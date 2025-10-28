import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { todos } from "@/db/schema";
import { auth } from "@/lib/auth";
import { eq, and, desc } from "drizzle-orm";
import { z } from "zod";

const createTodoSchema = z.object({
    content: z.string().min(1, "Content is required"),
    dueDate: z.string().optional(),
});

// GET /api/todos - Fetch user's todos
export async function GET() {
    try {
        const session = await auth.api.getSession({
            headers: new Headers(),
        });

        if (!session?.user?.id) {
            return NextResponse.json(
                { error: "Unauthorized" },
                { status: 401 }
            );
        }

        const userTodos = await db
            .select()
            .from(todos)
            .where(eq(todos.userId, session.user.id))
            .orderBy(desc(todos.createdAt));

        return NextResponse.json(userTodos);
    } catch (error) {
        console.error("Error fetching todos:", error);
        return NextResponse.json(
            { error: "Failed to fetch todos" },
            { status: 500 }
        );
    }
}

// POST /api/todos - Create new todo
export async function POST(request: NextRequest) {
    try {
        const session = await auth.api.getSession({
            headers: new Headers(),
        });

        if (!session?.user?.id) {
            return NextResponse.json(
                { error: "Unauthorized" },
                { status: 401 }
            );
        }

        const body = await request.json();
        const validatedData = createTodoSchema.parse(body);

        const newTodo = await db.insert(todos).values({
            userId: session.user.id,
            content: validatedData.content,
            dueDate: validatedData.dueDate ? new Date(validatedData.dueDate) : null,
        }).returning();

        return NextResponse.json(newTodo[0], { status: 201 });
    } catch (error) {
        if (error instanceof z.ZodError) {
            return NextResponse.json(
                { error: "Invalid data", details: error.errors },
                { status: 400 }
            );
        }

        console.error("Error creating todo:", error);
        return NextResponse.json(
            { error: "Failed to create todo" },
            { status: 500 }
        );
    }
}