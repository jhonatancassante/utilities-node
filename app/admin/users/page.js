import AdminUsersPage from "./client.js";

export const metadata = {
  title: "Gerenciar usuários",
  description: "Pesquise e gerencie contas e permissões de usuários.",
};

export default async function Page({ searchParams }) {
  const { username } = await searchParams;

  return <AdminUsersPage username={username} />;
}
