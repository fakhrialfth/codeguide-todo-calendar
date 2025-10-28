"use client";

import { useState, useEffect } from "react";
import { TodoList } from "./todo-list";
import { TodoForm } from "./todo-form";
import { TodoCalendarView } from "./todo-calendar-view";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "sonner";
import { Todo } from "@/db/schema";

interface TodoDashboardProps {
    initialTodos: Todo[];
}

export function TodoDashboard({ initialTodos }: TodoDashboardProps) {
    const [todos, setTodos] = useState<Todo[]>(initialTodos);
    const [isFormOpen, setIsFormOpen] = useState(false);
    const [editingTodo, setEditingTodo] = useState<Todo | null>(null);
    const [activeView, setActiveView] = useState("list");

    // Refresh todos from server
    const refreshTodos = async () => {
        try {
            const response = await fetch("/api/todos");
            if (response.ok) {
                const updatedTodos = await response.json();
                setTodos(updatedTodos);
            } else {
                throw new Error("Failed to fetch todos");
            }
        } catch (error) {
            console.error("Error refreshing todos:", error);
            toast.error("Failed to refresh tasks");
        }
    };

    // Create new todo
    const handleCreateTodo = async (data: { content: string; dueDate?: Date }) => {
        try {
            const response = await fetch("/api/todos", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    content: data.content,
                    dueDate: data.dueDate?.toISOString(),
                }),
            });

            if (!response.ok) {
                throw new Error("Failed to create todo");
            }

            await refreshTodos();
        } catch (error) {
            console.error("Error creating todo:", error);
            throw error;
        }
    };

    // Update todo
    const handleUpdateTodo = async (id: string, updates: Partial<Todo>) => {
        try {
            const response = await fetch(`/api/todos/${id}`, {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    ...updates,
                    dueDate: updates.dueDate ? updates.dueDate.toISOString() : null,
                }),
            });

            if (!response.ok) {
                throw new Error("Failed to update todo");
            }

            await refreshTodos();
        } catch (error) {
            console.error("Error updating todo:", error);
            throw error;
        }
    };

    // Delete todo
    const handleDeleteTodo = async (id: string) => {
        try {
            const response = await fetch(`/api/todos/${id}`, {
                method: "DELETE",
            });

            if (!response.ok) {
                throw new Error("Failed to delete todo");
            }

            await refreshTodos();
            toast.success("Task deleted successfully!");
        } catch (error) {
            console.error("Error deleting todo:", error);
            throw error;
        }
    };

    // Toggle todo completion
    const handleToggleComplete = async (id: string, isCompleted: boolean) => {
        try {
            await handleUpdateTodo(id, { isCompleted });
        } catch (error) {
            toast.error("Failed to update task status");
        }
    };

    // Edit todo
    const handleEditTodo = (todo: Todo) => {
        setEditingTodo(todo);
        setIsFormOpen(true);
    };

    // Create new todo
    const handleCreateNew = () => {
        setEditingTodo(null);
        setIsFormOpen(true);
    };

    // Handle form submission
    const handleFormSubmit = async (data: { content: string; dueDate?: Date }) => {
        if (editingTodo) {
            await handleUpdateTodo(editingTodo.id, data);
        } else {
            await handleCreateTodo(data);
        }
    };

    return (
        <div className="flex-1 space-y-6 p-4 md:p-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Task Manager</h1>
                    <p className="text-muted-foreground">
                        Organize your tasks and boost your productivity
                    </p>
                </div>
            </div>

            <Tabs value={activeView} onValueChange={setActiveView} className="space-y-6">
                <TabsList className="grid w-full grid-cols-2 lg:w-400">
                    <TabsTrigger value="list" className="gap-2">
                        List View
                    </TabsTrigger>
                    <TabsTrigger value="calendar" className="gap-2">
                        Calendar View
                    </TabsTrigger>
                </TabsList>

                <TabsContent value="list" className="space-y-6">
                    <TodoList
                        todos={todos}
                        onUpdate={handleUpdateTodo}
                        onDelete={handleDeleteTodo}
                        onEdit={handleEditTodo}
                        onCreateNew={handleCreateNew}
                    />
                </TabsContent>

                <TabsContent value="calendar" className="space-y-6">
                    <TodoCalendarView
                        todos={todos}
                        onEditTodo={handleEditTodo}
                        onToggleComplete={handleToggleComplete}
                    />
                </TabsContent>
            </Tabs>

            <TodoForm
                isOpen={isFormOpen}
                onClose={() => setIsFormOpen(false)}
                onSubmit={handleFormSubmit}
                editingTodo={editingTodo}
            />
        </div>
    );
}