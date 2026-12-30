import type { Metadata } from "next";
import Link from "next/link";
import { cookies } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { createClient } from "@/utils/supabase/server";
import { parsePlan } from "@/lib/plan/types"
import { EditorLoader } from "@/components/editor/editor-loader"
import { REQUEST_STATUS_LABEL, type RequestStatus } from "@/lib/domain/request-state";


export const metadata: Metadata = { title: "Проєкт" };

type ProjectRequest = {
  id: string;
  status: RequestStatus; 
  created_at: string;
  designer: { name: string } | null;
};

export default async function ProjectPage({ params }: PageProps<"/projects/[id]">) {
  const supabase = createClient (await cookies());
  const {data: {user} } = await supabase.auth.getUser();
  if (!user) redirect ("/login");
  const { id } = await params;

  const { data: project} = await supabase.from("projects") .select("title, plan") .eq("id", id) .single()
  if (!project) notFound();
  const { data: requests } = await supabase
  .from("design_requests")
  .select("id, status, created_at, designer:profiles!designer_id(name)")
  .eq("project_id", id) 
  .order("created_at", { ascending: false }) 
  .overrideTypes<ProjectRequest[], { merge: false }>();

  return (
    <>
      <Link href="/projects"> Усі проєкти</Link>
      <h1>{project.title}</h1>
      <EditorLoader projectId={id} initialPlan={parsePlan(project.plan)}/>

      <h2>Запити дизайнерам</h2>    
      {requests?.length === 0 && <p>Запитів ще немає. Оберіть дизайнера в каталозі.</p>}     
      <ul>      
      {requests?.map((r) => (        
      <li key={r.id}>          
      Дизайнер {r.designer?.name}: {REQUEST_STATUS_LABEL[r.status]}        
      </li>       
      ))}     
      </ul>
    </>
  );
}
