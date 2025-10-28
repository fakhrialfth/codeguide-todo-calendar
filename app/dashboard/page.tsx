import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { db } from "@/db";
import { todos } from "@/db/schema";
import { eq, desc } from "drizzle-orm";
import { TodoDashboard } from "@/components/todo-dashboard";

export default async function DashboardPage() {
    const session = await auth.api.getSession({
        headers: new Headers(),
    });

    if (!session?.user?.id) {
        redirect("/sign-in");
    }

    // Fetch user's todos
    const userTodos = await db
        .select()
        .from(todos)
        .where(eq(todos.userId, session.user.id))
        .orderBy(desc(todos.createdAt));

    return <TodoDashboard initialTodos={userTodos} />;
}