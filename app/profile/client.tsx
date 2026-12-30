"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Mail, Pen } from "lucide-react";

import AccountForm, { type AccountChanges } from "@/components/AccountForm";
import Container from "@/components/Container";
import ErrorAlert from "@/components/ErrorAlert";
import Hint from "@/components/Hint";
import Layout from "@/components/Layout";
import PageCard from "@/components/PageCard";
import PageHeader from "@/components/PageHeader";
import PasswordForm, { type PasswordChange } from "@/components/PasswordForm";
import PhotoDialog from "@/components/PhotoDialog";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import UserAvatar from "@/components/UserAvatar";
import useUser from "@/hooks/use-user.ts";
import requestAPI, { type CurrentUser } from "@/lib/client/api.ts";
import { showSuccess } from "@/lib/client/feedback.ts";

function ProfilePage() {
  const router = useRouter();
  const { user, error, isLoading, setUser } = useUser();

  useEffect(() => {
    if (!isLoading && !user && !error) {
      router.replace("/login");
    }
  }, [error, isLoading, router, user]);

  return (
    <Layout>
      <Container>
        <PageCard>
          {user ? (
            <Profile user={user} onUpdated={setUser} />
          ) : error ? (
            <ErrorAlert action={error.action}>
              {error.statusCode
                ? error.message
                : "Não foi possível carregar os dados da sua conta."}
            </ErrorAlert>
          ) : (
            <ProfileSkeleton />
          )}
        </PageCard>
      </Container>
    </Layout>
  );
}

// Com as medidas da página pronta, para o cartão não crescer quando os dados chegam.
function ProfileSkeleton() {
  return (
    <div role="status" className="flex flex-col items-center">
      <span className="sr-only">Carregando seus dados...</span>
      <Skeleton className="mb-4.5 size-44 rounded-full" />
      <Skeleton className="mb-4 h-6 w-32 rounded-full" />
      <Skeleton className="h-11 w-48" />
      <Skeleton className="mt-3 mb-7 h-6 w-4/5 max-sm:h-12" />
      <Skeleton className="mb-4 h-9 w-full" />
      <Skeleton className="h-93 w-full max-sm:h-102" />
    </div>
  );
}

function Profile({
  user,
  onUpdated,
}: {
  user: CurrentUser;
  onUpdated: (user: CurrentUser) => Promise<unknown>;
}) {
  const [pendingEmail, setPendingEmail] = useState("");
  const [isEditingPhoto, setIsEditingPhoto] = useState(false);

  async function save(
    changes: AccountChanges | PasswordChange | { profile_photo: string },
  ) {
    return requestAPI<CurrentUser>(
      `/api/v1/users/${encodeURIComponent(user.username)}`,
      { method: "PATCH", body: JSON.stringify(changes) },
    );
  }

  async function handleSaveAccount(changes: AccountChanges) {
    await save(changes);
    // O e-mail só muda depois da confirmação.
    await onUpdated({
      ...user,
      name: changes.name ?? user.name,
      username: changes.username ?? user.username,
    });
    if (changes.email) {
      setPendingEmail(changes.email);
    }
    showSuccess("Alterações salvas.");
  }

  async function handleSavePassword(change: PasswordChange) {
    await save(change);
    showSuccess("Senha alterada.");
  }

  async function handleSavePhoto(profilePhoto: string) {
    const savedUser = await save({ profile_photo: profilePhoto });
    await onUpdated({
      ...user,
      profile_photo_url: savedUser.profile_photo_url,
    });
    showSuccess("Foto de perfil alterada.");
  }

  return (
    <>
      <div className="relative mx-auto mb-4.5 size-44">
        <ProfilePhoto user={user} />
        <Hint label="Alterar foto">
          <Button
            size="icon-lg"
            className="absolute right-1 bottom-1 rounded-full border-2 border-card shadow-md"
            aria-label="Alterar foto de perfil"
            onClick={() => setIsEditingPhoto(true)}
          >
            <Pen />
          </Button>
        </Hint>
      </div>
      {isEditingPhoto && (
        <PhotoDialog
          user={user}
          onSave={handleSavePhoto}
          onClose={() => setIsEditingPhoto(false)}
        />
      )}

      <PageHeader
        tag={user.position || "Não informado"}
        title="Meu perfil"
        intro="Confira e atualize as informações da sua conta."
      />

      {pendingEmail && (
        <Alert className="mb-5" role="status">
          <Mail />
          <AlertTitle>Falta confirmar o novo e-mail</AlertTitle>
          <AlertDescription>
            <p>
              Enviamos um link de confirmação para{" "}
              <strong>{pendingEmail}</strong>. O e-mail da conta só muda depois
              que você abrir esse link.
            </p>
          </AlertDescription>
        </Alert>
      )}

      <Tabs defaultValue="account">
        <TabsList className="mb-4 w-full" aria-label="Seções do perfil">
          <TabsTrigger value="account">Dados pessoais</TabsTrigger>
          <TabsTrigger value="password">Senha</TabsTrigger>
        </TabsList>
        <TabsContent value="account" keepMounted>
          <AccountForm user={user} isOwnAccount onSubmit={handleSaveAccount} />
        </TabsContent>
        <TabsContent value="password" keepMounted>
          <PasswordForm isOwnAccount onSubmit={handleSavePassword} />
        </TabsContent>
      </Tabs>
    </>
  );
}

// Com foto, o clique abre a imagem inteira, sem o recorte.
function ProfilePhoto({ user }: { user: CurrentUser }) {
  const avatar = (
    <UserAvatar
      user={user}
      className="size-44"
      fallbackClassName="text-4xl font-bold"
    />
  );

  if (!user.profile_photo_url) {
    return avatar;
  }

  return (
    <Dialog>
      <DialogTrigger
        className="cursor-zoom-in rounded-full"
        aria-label="Ampliar foto de perfil"
      >
        {avatar}
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Foto de perfil</DialogTitle>
        </DialogHeader>
        <Image
          className="block h-auto w-full rounded-md"
          src={user.profile_photo_url.replace(
            "/c_fill,g_center,h_256,w_256/",
            "/",
          )}
          alt={`Foto de perfil de ${user.username}`}
          width={1024}
          height={1024}
          unoptimized
          loading="eager"
        />
      </DialogContent>
    </Dialog>
  );
}

export default ProfilePage;
