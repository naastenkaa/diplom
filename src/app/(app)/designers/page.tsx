import type { Metadata } from "next";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { createClient } from "@/utils/supabase/server";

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

    return(
        <>
        <h1>Дизайнери</h1>
        {designers?.length === 0 && <p>Поки немає схвалених дизайнерів.</p>}
        {designers?.map((d) => (<section key={d.id}>
            <h2>
               {d.profiles?.name}</h2>
               <p><b>{d.specialization}</b></p>
               <p>{d.bio}</p>
               <hr/>
               </section>))}
        </>
    );
}