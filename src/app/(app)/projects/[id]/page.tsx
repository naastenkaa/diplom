import type { Metadata } from "next";
import Link from "next/link";
import { cookies } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { createClient } from "@/utils/supabase/server";
import { parsePlan } from "@/lib/plan/types"
import { EditorLoader } from "@/components/editor/editor-loader"

export const metadata: Metadata = { title: "Проєкт" };

// TODO: завантажити проєкт з Supabase і показати редактор плану.
export default async function ProjectPage({ params }: PageProps<"/projects/[id]">) {
  const supabase = createClient (await cookies());
  const {data: {user} } = await supabase.auth.getUser();
  if (!user) redirect ("/login");
  const { id } = await params;

  const { data: project} = await supabase.from("projects") .select("title, plan") .eq("id", id) .single()
  if (!project) notFound();

  return (
    <>
      <Link href="/projects"> Усі проєкти</Link>
      <h1>{project.title}</h1>
      <EditorLoader projectId={id} initialPlan={parsePlan(project.plan)}/>
    </>
  );
}
