import type { Metadata } from "next";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { createClient } from "@/utils/supabase/server";
import { sendRequest } from "./actions";

export const metadata: Metadata = {title: "Дизайнери"};

type DesignerCard = {
    id: string;
    specialization: string;
    bio: string | null;
    profiles: {name: string} | null;
}

export default async function DesignerPage() {
    const supabase = createClient(await cookies());
    const {data: {user}} = await supabase.auth.getUser();
    if(!user) redirect("/login");

    const {data: designers} = await supabase 
    .from("designer_profiles") 
    .select("id,specialization, bio, profiles(name)")
    .eq("approved", true)
    .order("created_at", {ascending: false})
    .overrideTypes<DesignerCard[], {merge:false}>();

    const { data: myProjects } = await supabase  
    .from("projects")   
    .select("id, title")   
    .eq("owner_id", user.id)  
    .order("created_at", { ascending: false });

    return(
        <>
        <h1>Дизайнери</h1>
        {designers?.length === 0 && <p>Поки немає схвалених дизайнерів.</p>}
        {designers?.map((d) => (<section key={d.id}>
            <h2>
               {d.profiles?.name}</h2>
               <p><b>{d.specialization}</b></p>
               <p>{d.bio}</p>               
                {d.id !== user.id && myProjects && myProjects.length > 0 && (               
                <form action={sendRequest}>                 
                <input type="hidden" name="designerId" value={d.id} />           
                    <p>                  
                    <label>Проєкт:{" "}<select name="projectId" required>                       
                    {myProjects.map((p) => (<option key={p.id} value={p.id}>{p.title}</option>                        
                    ))}                   
                    </select>                   
                    </label>                 
                    </p>                 
                <p>
                    <textarea name="message" placeholder="Коротко опишіть завдання" rows={3} cols={50} maxLength={1000} />
                </p>
                  <button type="submit">Надіслати запит</button>
                  </form>             
                    )}
               <hr/>
               </section>))}
        </>
    );
}