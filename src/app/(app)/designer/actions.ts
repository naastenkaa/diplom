"use server";

import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/utils/supabase/server";

// Правила для полей формы
const profileSchema = z.object({
specialization: z.string().trim().min(2).max(80),
bio: z.string().trim().max(1000),
});

export async function saveDesignerProfile(formData: FormData) {
    const parsed = profileSchema.safeParse({ specialization: formData.get("specialization"), bio: formData.get("bio") ?? "",
    });
  
    if (!parsed.success) return;
    const supabase = createClient(await cookies());
    const { data: { user } } = await supabase.auth.getUser();
  
    if (!user) return;
    // Есть ли уже профиль?
    const { data: existing } = await supabase
    .from("designer_profiles")
    .select("id")
    .eq("id", user.id)
    .maybeSingle();
    const { error } = existing
    ? await supabase.from("designer_profiles").update(parsed.data).eq("id", user.id)  
    : await supabase.from("designer_profiles").insert(parsed.data);

    if (error) throw new Error(error.message);
    revalidatePath("/designer");
}
