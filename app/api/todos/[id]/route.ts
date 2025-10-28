import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { todos } from "@/db/schema";
import { auth } from "@/lib/auth";
import { eq, and } from "drizzle-orm";
import { z } from "zod";

const updateTodoSchema = z.object({
    content: z.string().min(1, "Content is required").optional(),
    isCompleted: z.boolean().optional(),
    dueDate: z.string().nullable().optional(),
});

// PUT /api/todos/[id] - Update todo
export async function PUT(
    request: NextRequest,
    { params }: { params: { id: string } }
) {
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
        const validatedData = updateTodoSchema.parse(body);

        // First check if todo exists and belongs to user
        const existingTodo = await db
            .select()
            .from(todos)
            .where(
                and(
                    eq(todos.id, params.id),
                    eq(todos.userId, session.user.id)
                )
            )
            .limit(1);

        if (existingTodo.length === 0) {
            return NextResponse.json(
                { error: "Todo not found" },
                { status: 404 }
            );
        }

        // Update todo
        const updateData: any = { updatedAt: new Date() };

        if (validatedData.content !== undefined) {
            updateData.content = validatedData.content;
        }
        if (validatedData.isCompleted !== undefined) {
            updateData.isCompleted = validatedData.isCompleted;
        }
        if (validatedData.dueDate !== undefined) {
            updateData.dueDate = validatedData.dueDate ? new Date(validatedData.dueDate) : null;
        }

        const updatedTodo = await db
            .update(todos)
            .set(updateData)
            .where(
                and(
                    eq(todos.id, params.id),
                    eq(todos.userId, session.user.id)
                )
            )
            .returning();

        return NextResponse.json(updatedTodo[0]);
    } catch (error) {
        if (error instanceof z.ZodError) {
            return NextResponse.json(
                { error: "Invalid data", details: error.errors },
                { status: 400 }
            );
        }

        console.error("Error updating todo:", error);
        return NextResponse.json(
            { error: "Failed to update todo" },
            { status: 500 }
        );
    }
}

// DELETE /api/todos/[id] - Delete todo
export async function DELETE(
    request: NextRequest,
    { params }: { params: { id: string } }
) {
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

        // First check if todo exists and belongs to user
        const existingTodo = await db
            .select()
            .from(todos)
            .where(
                and(
                    eq(todos.id, params.id),
                    eq(todos.userId, session.user.id)
                )
            )
            .limit(1);

        if (existingTodo.length === 0) {
            return NextResponse.json(
                { error: "Todo not found" },
                { status: 404 }
            );
        }

        // Delete todo
        await db
            .delete(todos)
            .where(
                and(
                    eq(todos.id, params.id),
                    eq(todos.userId, session.user.id)
                )
            );

        return NextResponse.json({ message: "Todo deleted successfully" });
    } catch (error) {
        console.error("Error deleting todo:", error);
        return NextResponse.json(
            { error: "Failed to delete todo" },
            { status: 500 }
        );
    }
}