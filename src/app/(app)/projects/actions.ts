"use server";

import { cookies } from "next/headers"; //доступ куки 
import { createClient } from "@/utils/supabase/server";
import { redirect } from "next/navigation";
import { projectTitleSchema } from "@/lib/domain/validation";
import { emptyPlan } from "@/lib/plan/types";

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