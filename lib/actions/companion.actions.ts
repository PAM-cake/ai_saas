'use server';

import { auth } from "@clerk/nextjs/server";
import { createSupabaseClient } from "../supabase";
import { Companion, CreateCompanion, GetAllCompanions } from "@/types";
import { FREE_COMPANION_LIMIT, MAX_SESSION_MINUTES, MAX_SESSIONS_PER_DAY, subjects, voices } from "@/constants";

/**
 * Validates companion input on the server (never trust the client form)
 * @param formData - The companion data submitted by the user
 * @returns The cleaned companion data
 */
const validateCompanion = (formData: CreateCompanion): CreateCompanion => {
    const name = String(formData.name ?? "").trim();
    const topic = String(formData.topic ?? "").trim();
    const duration = Math.round(Number(formData.duration));

    if (name.length < 2 || name.length > 80) throw new Error("Name must be between 2 and 80 characters");
    if (topic.length < 2 || topic.length > 500) throw new Error("Topic must be between 2 and 500 characters");
    if (!subjects.includes(formData.subject)) throw new Error("Please choose a valid subject");
    if (!(formData.voice in voices)) throw new Error("Please choose a valid voice");
    if (!["formal", "casual"].includes(formData.style)) throw new Error("Please choose a valid style");
    if (!Number.isFinite(duration) || duration < 1 || duration > MAX_SESSION_MINUTES) {
        throw new Error(`Duration must be between 1 and ${MAX_SESSION_MINUTES} minutes`);
    }

    return { name, topic, duration, subject: formData.subject, voice: formData.voice, style: formData.style };
}

/**
 * Creates a new companion in the database
 * Returns a message instead of throwing, because Next.js hides thrown
 * server action messages in production builds
 * @param formData - The companion data to create
 * @returns The created companion, or an error message to show the user
 */
export const createCompanion = async (
    formData: CreateCompanion
): Promise<{ companion: Companion; error?: never } | { companion?: never; error: string }> => {
    try {
        const { userId: author } = await auth();
        if (!author) throw new Error("Unauthorized");

        // Enforce the plan limit on the server, not only in the UI
        if (!(await newCompanionPermissions())) {
            throw new Error("You've reached your companion limit. Upgrade your plan to create more.");
        }

        const supabase = createSupabaseClient();
        const { data, error } = await supabase
            .from("companions")
            .insert({ ...validateCompanion(formData), author })
            .select()
            .single();

        if (error) throw new Error(error.message);
        if (!data) throw new Error("Failed to create companion");

        return { companion: data as Companion };
    } catch (error) {
        console.error("Error in createCompanion:", error);
        const message = error instanceof Error ? error.message : "";
        // Only show messages we wrote ourselves; hide raw database errors
        const isFriendly = message === "Unauthorized" || message.startsWith("You've reached") ||
            / must be | choose a valid /.test(message);
        return { error: isFriendly ? message : "Something went wrong while creating your companion. Please try again." };
    }
}

/**
 * Retrieves a paginated list of companions with optional filtering
 * @param params - Query parameters including limit, page, subject, and topic
 * @returns Array of matching companions
 */
export const getAllCompanions = async ({limit = 10 , page = 1, subject, topic}: GetAllCompanions) => {
    try {
        const supabase = createSupabaseClient();

        let query = supabase.from("companions").select();

        // Apply subject filter if specified
        if (subject && subject !== 'all') {
            query = query.ilike("subject", `%${subject}%`);
        }

        // Apply topic filter if specified (strip characters that have meaning in PostgREST filters)
        if (topic) {
            const safeTopic = String(topic).replace(/[,()%*]/g, " ");
            query = query.or(`topic.ilike.%${safeTopic}%,name.ilike.%${safeTopic}%`);
        }

        // Apply pagination and sorting
        query = query.order('created_at', { ascending: false })
                    .range((page - 1) * limit, page * limit - 1);

        const { data: companions, error } = await query;

        if (error) throw new Error(error.message);
        return (companions || []) as Companion[];
    } catch (error) {
        console.error('Error fetching companions:', error);
        return [];
    }
}

/**
 * Retrieves a single companion by ID
 * @param id - The companion ID to fetch
 * @returns The companion object or null if not found
 */
export const getCompanion = async (id: string) => {
    try {
        const supabase = createSupabaseClient();
        const { data, error } = await supabase
            .from("companions")
            .select()
            .eq("id", id)
            .maybeSingle();

        if (error) throw new Error(error.message);

        return data as Companion | null;
    } catch (error) {
        console.error("Error in getCompanion:", error);
        return null;
    }
}

/**
 * Records a new session in the session history
 * @param companionId - The ID of the companion used in the session
 * @returns The created session record
 */
export const addToSessionHistory = async(companionId:string)=>{
    const {userId} = await auth()
    if (!userId) throw new Error("Unauthorized");

    const supabase = createSupabaseClient()
    const {data,error} = await supabase.from('session_history').insert({
        companion_id: companionId,
        user_id: userId,
    })

    if(error) throw new Error(error.message);

    return data
}

/**
 * Turns session rows into a list of unique companions, newest first.
 * Rows whose companion was deleted come back as null and are skipped.
 */
const uniqueSessionCompanions = (rows: { companions: unknown }[] | null) => {
    const uniqueCompanions = new Map<string, Companion>();
    (rows ?? []).forEach(({ companions }) => {
        const companion = companions as Companion | null;
        if (companion && !uniqueCompanions.has(companion.id)) {
            uniqueCompanions.set(companion.id, companion);
        }
    });
    return Array.from(uniqueCompanions.values());
}

/**
 * Retrieves recent sessions for the current user
 * @param limit - Maximum number of sessions to return
 * @returns Array of unique companions from recent sessions
 */
export const getRecentSessions = async(limit=10)=>{
    const { userId } = await auth();
    if (!userId) throw new Error("Unauthorized");

    return getUserSessions(userId, limit);
}

/**
 * Retrieves sessions for a specific user
 * @param userId - The user ID to fetch sessions for
 * @param limit - Maximum number of sessions to return
 * @returns Array of unique companions from user's sessions
 */
export const getUserSessions = async(userId:string, limit=10)=>{
    const supabase = createSupabaseClient()
    const {data,error} = await supabase
        .from('session_history')
        .select(`companions:companion_id (*)`)
        .eq('user_id',userId)
        .order('created_at', {ascending:false})
        .limit(limit)

        if(error) throw new Error(error.message)

        return uniqueSessionCompanions(data);
}

/**
 * Counts every completed session for a user
 * @param userId - The user ID to count sessions for
 * @returns Total number of sessions
 */
export const getUserSessionCount = async(userId:string)=>{
    const supabase = createSupabaseClient()
    const { count, error } = await supabase
        .from('session_history')
        .select('id', { count: 'exact', head: true })
        .eq('user_id', userId)

    if(error) throw new Error(error.message)

    return count ?? 0
}

/**
 * Checks whether the current user may start another voice session today
 * (rolling 24 hours), to keep Vapi usage and cost bounded
 * @returns Whether a session is allowed and how many are left
 */
export const getSessionAllowance = async () => {
    const { userId } = await auth();
    if (!userId) return { allowed: false, remaining: 0 };

    const since = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
    const supabase = createSupabaseClient();
    const { count, error } = await supabase
        .from('session_history')
        .select('id', { count: 'exact', head: true })
        .eq('user_id', userId)
        .gte('created_at', since);

    if (error) throw new Error(error.message);

    const remaining = Math.max(MAX_SESSIONS_PER_DAY - (count ?? 0), 0);
    return { allowed: remaining > 0, remaining };
}

/**
 * Retrieves all companions created by a specific user
 * @param userId - The user ID to fetch companions for
 * @returns Array of companions created by the user
 */
export const getUserCompanions = async(userId:string)=>{
    const supabase = createSupabaseClient()
    const {data,error} = await supabase
        .from('companions')
        .select()
        .eq('author',userId)
        .order('created_at', {ascending:false})

        if(error) throw new Error(error.message)

        return (data || []) as Companion[]
}

/**
 * Checks if a user can create a new companion based on their subscription plan
 * @returns Boolean indicating if user can create a new companion
 */
export const newCompanionPermissions = async () => {
    const { userId, has } = await auth();
    if (!userId) return false;

    const supabase = createSupabaseClient();

    // Users without a paid plan get the free allowance
    let limit = FREE_COMPANION_LIMIT;

    // Paid plans can only raise the limit, never drop it below the free tier
    if(has({ plan: 'pro' })) {
        return true;
    } else if(has({ feature: "10_companion_limit" })) {
        limit = Math.max(limit, 10);
    } else if(has({ feature: "3_companion_limit" })) {
        limit = Math.max(limit, 3);
    }

    // Check current companion count
    const { count, error } = await supabase
        .from('companions')
        .select('id', { count: 'exact', head: true })
        .eq('author', userId)

    if(error) throw new Error(error.message);

    return (count ?? 0) < limit;
}

/**
 * Deletes a companion after verifying ownership
 * @param id - The ID of the companion to delete
 * @returns Boolean indicating success
 */
export const deleteCompanion = async (id: string) => {
    try {
        const { userId } = await auth();
        if (!userId) throw new Error("Unauthorized");

        const supabase = createSupabaseClient();

        // Verify companion ownership
        const { data: companion, error: fetchError } = await supabase
            .from("companions")
            .select("author")
            .eq("id", id)
            .maybeSingle();

        if (fetchError) throw new Error(fetchError.message);
        if (!companion) throw new Error("Companion not found");
        if (companion.author !== userId) throw new Error("Unauthorized");

        // Delete the companion
        let { error: deleteError } = await supabase
            .from("companions")
            .delete()
            .eq("id", id);

        // If session history still references it (foreign key), clear those rows and retry
        if (deleteError?.code === "23503") {
            const { error: historyError } = await supabase
                .from("session_history")
                .delete()
                .eq("companion_id", id);
            if (historyError) throw new Error(historyError.message);

            ({ error: deleteError } = await supabase
                .from("companions")
                .delete()
                .eq("id", id));
        }

        if (deleteError) throw new Error(deleteError.message);

        return true;
    } catch (error) {
        console.error("Error in deleteCompanion:", error);
        throw error;
    }
}
