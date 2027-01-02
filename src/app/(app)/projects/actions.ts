"use server";

import { cookies } from "next/headers"; //доступ куки 
import { createClient } from "@/utils/supabase/server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache"; 
import { z } from "zod";
import { projectTitleSchema } from "@/lib/domain/validation";
import { emptyPlan, planSchema, type Plan } from "@/lib/plan/types";

export async function createProject (formData: FormData) {
    const parsed = projectTitleSchema.safeParse(formData.get("title"));
    if (!parsed.success) return;

    const supabase = createClient (await cookies());
    const { data, error} = await supabase.from("projects").insert({
        title: parsed.data,
        plan: emptyPlan()
    })
    .select("id")
    .single();

    if (error) throw new Error(error.message);
    redirect (`/projects/${data.id}`);
}

export async function savePlan(projectId: string, plan: Plan) {
    const parsed = planSchema.safeParse(plan);
    if(!parsed.success) return false;

    const supabase = createClient (await cookies())
    const { error } = await supabase.from("projects") .update({plan: parsed.data, updated_at: new Date().toISOString() }) 
    .eq("id", projectId)
    .select("id")
    .single();

    return !error;
}

const proposeSchema = z.object({   
    projectId: z.uuid(),    
    note: z.string().trim().max(500),
});

// Дизайнер предлагает новую версию плана. План клиента (projects.plan) НЕ меняется.
export async function proposeVersion(projectId: string, plan: Plan, note: string) {  
    const input = proposeSchema.safeParse({ projectId, note });   
    const parsedPlan = planSchema.safeParse(plan);  
    if (!input.success || !parsedPlan.success) return false;

    
    const supabase = createClient(await cookies());   
    const { error } = await supabase.from("project_versions").insert({    
        project_id: input.data.projectId,     
        plan: parsedPlan.data,      
        note: input.data.note || null,   
    });

    if (error) return false;  
    revalidatePath(`/projects/${projectId}`);  
    return true;
}

