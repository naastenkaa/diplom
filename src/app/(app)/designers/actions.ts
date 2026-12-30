"use server"

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { createClient } from "@/utils/supabase/server";

const requestSchema = z.object({  
    designerId: z.uuid(),  
    projectId: z.uuid(),
    message: z.string().trim().max(1000),
});

export async function sendRequest(formData: FormData) {
    const parsed = requestSchema.safeParse({    
    designerId: formData.get("designerId"),  
    projectId: formData.get("projectId"),  
    message: formData.get("message") ?? "", 
    });
  
    if (!parsed.success) return;

 
    const supabase = createClient(await cookies()); 
    const { error } = await supabase.from("design_requests").insert({   
        project_id: parsed.data.projectId,    
        designer_id: parsed.data.designerId,    
        message: parsed.data.message,  
    });
    
    if (error) throw new Error(error.message); 
    redirect(`/projects/${parsed.data.projectId}`);
}