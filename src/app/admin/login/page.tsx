import type { Metadata } from "next";
import { FormLogin } from "./FormLogin";

export const metadata: Metadata = { title: "Acesso ao painel", robots: { index: false, follow: false } };

export default function Login() {
  return <FormLogin />;
}
