"use client";

import { useState, useEffect } from "react";
import { TodoItem } from "./todo-item";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Search, Plus, Filter } from "lucide-react";
import { cn } from "@/lib/utils";
import { Todo } from "@/db/schema";

interface TodoListProps {
    todos: Todo[];
    onUpdate: (id: string, updates: Partial<Todo>) => void;
    onDelete: (id: string) => void;
    onEdit: (todo: Todo) => void;
    onCreateNew: () => void;
}

export function TodoList({ todos, onUpdate, onDelete, onEdit, onCreateNew }: TodoListProps) {
    const [searchQuery, setSearchQuery] = useState("");
    const [activeTab, setActiveTab] = useState("all");

    const filteredTodos = todos.filter(todo => {
        const matchesSearch = todo.content.toLowerCase().includes(searchQuery.toLowerCase());

        if (activeTab === "active") return matchesSearch && !todo.isCompleted;
        if (activeTab === "completed") return matchesSearch && todo.isCompleted;
        return matchesSearch;
    });

    const activeTodosCount = todos.filter(todo => !todo.isCompleted).length;
    const completedTodosCount = todos.filter(todo => todo.isCompleted).length;

    return (
        <div className="space-y-6">
            {/* Header with stats and actions */}
            <Card>
                <CardHeader>
                    <div className="flex items-center justify-between">
                        <div>
                            <CardTitle className="text-2xl font-bold">My Tasks</CardTitle>
                            <div className="flex items-center gap-4 mt-2">
                                <Badge variant="secondary" className="text-sm">
                                    {activeTodosCount} Active
                                </Badge>
                                <Badge variant="outline" className="text-sm">
                                    {completedTodosCount} Completed
                                </Badge>
                            </div>
                        </div>
                        <Button onClick={onCreateNew} className="gap-2">
                            <Plus className="h-4 w-4" />
                            Add Task
                        </Button>
                    </div>
                </CardHeader>
                <CardContent>
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input
                            placeholder="Search tasks..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="pl-10"
                        />
                    </div>
                </CardContent>
            </Card>

            {/* Todo list with tabs */}
            <Card>
                <CardHeader>
                    <Tabs value={activeTab} onValueChange={setActiveTab}>
                        <TabsList>
                            <TabsTrigger value="all">All Tasks</TabsTrigger>
                            <TabsTrigger value="active">Active</TabsTrigger>
                            <TabsTrigger value="completed">Completed</TabsTrigger>
                        </TabsList>
                    </Tabs>
                </CardHeader>
                <CardContent>
                    {filteredTodos.length === 0 ? (
                        <div className="text-center py-12">
                            <div className="text-muted-foreground mb-4">
                                {searchQuery ? (
                                    <>
                                        <p>No tasks found matching "{searchQuery}"</p>
                                        <p className="text-sm mt-1">Try a different search term</p>
                                    </>
                                ) : (
                                    <>
                                        {activeTab === "completed" ? (
                                            <>
                                                <p>No completed tasks yet</p>
                                                <p className="text-sm mt-1">Complete some tasks to see them here</p>
                                            </>
                                        ) : activeTab === "active" ? (
                                            <>
                                                <p>No active tasks</p>
                                                <p className="text-sm mt-1">All caught up! Add a new task to get started</p>
                                            </>
                                        ) : (
                                            <>
                                                <p>No tasks yet</p>
                                                <p className="text-sm mt-1">Create your first task to get started</p>
                                            </>
                                        )}
                                    </>
                                )}
                            </div>
                            {!searchQuery && (
                                <Button onClick={onCreateNew} variant="outline" className="gap-2">
                                    <Plus className="h-4 w-4" />
                                    Create Task
                                </Button>
                            )}
                        </div>
                    ) : (
                        <div className="space-y-3">
                            {filteredTodos.map((todo) => (
                                <TodoItem
                                    key={todo.id}
                                    todo={todo}
                                    onUpdate={onUpdate}
                                    onDelete={onDelete}
                                    onEdit={onEdit}
                                />
                            ))}
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}