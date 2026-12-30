import type { Metadata } from "next";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { createClient } from "@/utils/supabase/server";
import { saveDesignerProfile } from "./actions";
import Link from "next/link";
import { availableActions, REQUEST_STATUS_LABEL, type RequestAction, type RequestStatus } from "@/lib/domain/request-state";
import { changeRequestStatus } from "../requests/actions";

export const metadata: Metadata = { title: "Кабінет дизайнера" };

type IncomingRequest = {
  id: string;
  status: RequestStatus;
  message: string | null; 
  client: { name: string } | null; 
  project: { id: string; title: string } | null;
};

const ACTION_LABEL: Record<RequestAction, string> = { 
  accept: "Прийняти", 
  decline: "Відхилити",
  complete: "Завершити",
  cancel: "Скасувати",
};

export default async function DesignerPage() {
  const supabase = createClient (await cookies());
  const {data: {user} } = await supabase.auth.getUser();
  if (!user) redirect ("/login");
  const {data: profile} = await supabase
  .from ("profiles").select("role").eq("id", user.id).single();
  if (profile?.role !== "DESIGNER") redirect ("/projects");
  const {data: dp} = await supabase
  .from("designer_profiles")
  .select("specialization, bio, approved")
  .eq("id", user.id)
  .maybeSingle();

  const status = !dp ? "Профіль не заповнено" :dp.approved? "Схваленно, ви в каталозі" : "На перевірці у адміністратра"
  //(dp = designer profile. Вложенное ?: читается так: нет профиля → первый текст; есть и одобрен → второй; есть, но не одобрен → третий.

  const { data: requests } = await supabase 
  .from("design_requests") 
  .select("id, status, message, client:profiles!client_id(name), project:projects(id, title)")  
  .eq("designer_id", user.id)  
  .order("created_at", { ascending: false })  
  .overrideTypes<IncomingRequest[], { merge: false }>();

  return (
    <>
      <h1>Мій профіль</h1>
      <p>Статус: {status}</p>
      <form action= {saveDesignerProfile}>
        <p>
          <label> Спеціалізація <br/>
          <input name="specialization" defaultValue={dp?.specialization ??""} required minLength= {2} maxLength={80}/>
          </label>
        </p>
        <p>
          <label>
            Про себе
            <br />
            <textarea name="bio" defaultValue={dp?.bio?? ""} rows={4} cols={50} maxLength={1000}/>
          </label>
        </p>
        <button type="submit">Зберегти профіль</button>
      </form>
      <hr/>
      <h1>Запити клієнтів</h1>    
      {requests?.length === 0 && <p>Запитів поки немає.</p>}   
      {requests?.map((r) => (     
      <section key={r.id}>        
      <h3>          
      {r.client?.name}:{" "}          
      {r.project && <Link href={`/projects/${r.project.id}`}>{r.project.title}</Link>}        
      </h3>     
      {r.message && <p>{r.message}</p>}        
      <p>Статус: {REQUEST_STATUS_LABEL[r.status]}</p>        
      {availableActions(r.status, "DESIGNER").map((a) => (          
      <form key={a} action={changeRequestStatus} style={{ display: "inline" }}>            
      <input type="hidden" name="requestId" value={r.id} />            
      <input type="hidden" name="action" value={a} />            
      <button type="submit">{ACTION_LABEL[a]}</button>           
      </form>        
      ))}        
      <hr />      
      </section>   
      ))}
    </>
  );
}

