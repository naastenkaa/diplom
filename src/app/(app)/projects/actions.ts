"use server";

import { cookies } from "next/headers"; //доступ куки 
import { createClient } from "@/utils/supabase/server";
import { redirect } from "next/navigation";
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