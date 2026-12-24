"use client";

import { useRef, useState, type ChangeEvent, type FormEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { toast } from "sonner";
import { updateProfile, uploadAvatar } from "@/api/profile";
import { useSession } from "@/api/session";
import { useAuthGuard } from "@/hooks/use-auth-guard";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

type SessionUser = NonNullable<ReturnType<typeof useSession>["user"]>;

function AvatarCard({ user }: { user: SessionUser }) {
  const [image, setImage] = useState(user.image ?? "");
  const [isUploading, setIsUploading] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);
  const initials = (user.name ?? "U").trim().slice(0, 2).toUpperCase();

  const handleFile = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast.error("Please choose an image file");
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      toast.error("Image must be 2 MB or smaller");
      return;
    }

    setIsUploading(true);
    try {
      const profile = await uploadAvatar(file);
      setImage(profile.image);
      toast.success("Profile photo updated");
    } catch (caught) {
      toast.error(
        caught instanceof Error
          ? caught.message
          : "Unable to upload profile photo",
      );
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <Card className="mt-6 border-nirog-mint">
      <CardContent className="flex flex-wrap items-center justify-between gap-4 p-4">
        <div className="flex items-center gap-3">
          {image ? (
            <Image
              src={image}
              alt="Profile avatar"
              width={64}
              height={64}
              unoptimized
              className="rounded-full object-cover"
            />
          ) : (
            <div className="flex size-16 items-center justify-center rounded-full bg-nirog-mint font-medium text-nirog-primary">
              {initials}
            </div>
          )}
          <div>
            <p className="font-medium text-nirog-ink">Profile photo</p>
            <p className="text-small text-nirog-ink/70">
              JPG, PNG or WebP, up to 2 MB.
            </p>
          </div>
        </div>
        <div>
          <input
            ref={fileInput}
            type="file"
            accept="image/*"
            aria-label="Choose profile photo"
            className="hidden"
            disabled={isUploading}
            onChange={(event) => void handleFile(event)}
          />
          <Button
            type="button"
            variant="outline"
            disabled={isUploading}
            onClick={() => fileInput.current?.click()}
          >
            {isUploading ? "Uploading…" : "Upload photo"}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

function ProfileForm({ user }: { user: SessionUser }) {
  const [name, setName] = useState(user.name ?? "");
  const [phone, setPhone] = useState(user.phone ?? "");
  const [bio, setBio] = useState(user.bio ?? "");
  const [isSaving, setIsSaving] = useState(false);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsSaving(true);
    try {
      await updateProfile({
        name: name.trim(),
        phone: phone.trim(),
        bio: bio.trim(),
      });
      toast.success("Profile updated");
    } catch (caught) {
      toast.error(
        caught instanceof Error ? caught.message : "Unable to update profile",
      );
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Card className="mt-6 border-nirog-mint">
      <CardHeader>
        <CardTitle className="text-body font-semibold text-nirog-ink">
          Personal information
        </CardTitle>
      </CardHeader>
      <CardContent>
        <form
          onSubmit={(event) => void submit(event)}
          className="flex flex-col gap-4"
        >
          <div>
            <label
              htmlFor="profile-email"
              className="text-small text-nirog-ink"
            >
              Email
            </label>
            <Input
              id="profile-email"
              value={user.email}
              disabled
              className="mt-1"
            />
          </div>
          <div>
            <label htmlFor="profile-name" className="text-small text-nirog-ink">
              Full name
            </label>
            <Input
              id="profile-name"
              required
              maxLength={80}
              value={name}
              onChange={(event) => setName(event.target.value)}
              className="mt-1"
            />
          </div>
          <div>
            <label
              htmlFor="profile-phone"
              className="text-small text-nirog-ink"
            >
              Phone
            </label>
            <Input
              id="profile-phone"
              type="tel"
              maxLength={30}
              placeholder="+880 17XXXXXXXX"
              value={phone}
              onChange={(event) => setPhone(event.target.value)}
              className="mt-1"
            />
          </div>
          <div>
            <label htmlFor="profile-bio" className="text-small text-nirog-ink">
              Bio
            </label>
            <Textarea
              id="profile-bio"
              maxLength={500}
              placeholder="A short note about yourself"
              value={bio}
              onChange={(event) => setBio(event.target.value)}
              className="mt-1"
            />
          </div>
          <Button
            type="submit"
            disabled={isSaving || name.trim() === ""}
            className="self-start"
          >
            {isSaving ? "Saving…" : "Save changes"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}

export default function ProfilePage() {
  const { isAllowed, isPending } = useAuthGuard([
    "patient",
    "operator",
    "admin",
  ]);
  const { user } = useSession();

  if (isPending) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-12 text-small text-nirog-ink/70">
        Loading…
      </main>
    );
  }

  if (!isAllowed || !user) return null;

  return (
    <main className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
      <h1 className="font-display text-page font-bold text-nirog-ink">
        Profile settings
      </h1>
      <p className="mt-2 text-body text-nirog-ink/70">
        Keep your contact details and bio up to date.
      </p>
      <AvatarCard key={`${user.id}-avatar`} user={user} />
      <ProfileForm key={`${user.id}-form`} user={user} />
      <Link
        href={`/dashboard/${user.role}`}
        className="mt-6 inline-block text-small font-medium text-nirog-primary underline underline-offset-4"
      >
        Back to dashboard
      </Link>
    </main>
  );
}
