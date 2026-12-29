import AdminUsersPage from "./client.tsx";

export const metadata = {
  title: "Gerenciar usuários",
  description: "Pesquise e gerencie contas e permissões de usuários.",
};

export default async function Page({
  searchParams,
}: PageProps<"/admin/users">) {
  const { username } = await searchParams;

  return <AdminUsersPage username={username} />;
}
