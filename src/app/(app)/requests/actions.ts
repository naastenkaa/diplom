"use server";

import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/utils/supabase/server";
import { nextStatus, type RequestAction, type RequestStatus } from "@/lib/domain/request-state";

const schema = z.object({
    requestId: z.uuid(),
    action: z.enum(["accept", "decline", "cancel", "complete"]),
});

export async function changeRequestStatus(formData: FormData) {
    const parsed = schema.safeParse({
        requestId: formData.get("requestId"),  
        action: formData.get("action"), 
    });
  
    if (!parsed.success) return;

    const supabase = createClient(await cookies());  
    const { data: { user } } = await supabase.auth.getUser();
    
    if (!user) return;
  
    const { data: request } = await supabase
        .from("design_requests") 
        .select("status, client_id, designer_id") 
        .eq("id", parsed.data.requestId)
        .single();
    
    if (!request) return;

    const actor = user.id === request.designer_id ? "DESIGNER" : 
    user.id === request.client_id ? "CLIENT" : null;
    if (!actor) return;
     
    let status: RequestStatus;
    try {  
    status = nextStatus(request.status as RequestStatus, parsed.data.action as RequestAction, actor);
    } catch {  
    return; 
    }

    const { error } = await supabase
    .from("design_requests")
    .update({ status, updated_at: new Date().toISOString() })
    .eq("id", parsed.data.requestId)
    .eq("status", request.status); // если кто-то успел поменять статус раньше — не перезаписываю
     
    if (error) throw new Error(error.message);
    revalidatePath("/designer"); 
    revalidatePath("/projects", "layout");
}