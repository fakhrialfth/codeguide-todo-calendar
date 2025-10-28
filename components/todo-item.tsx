"use client";

import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import {
    Pencil,
    Trash2,
    Calendar,
    CheckCircle2,
    Circle
} from "lucide-react";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import { Todo } from "@/db/schema";

interface TodoItemProps {
    todo: Todo;
    onUpdate: (id: string, updates: Partial<Todo>) => void;
    onDelete: (id: string) => void;
    onEdit: (todo: Todo) => void;
}

export function TodoItem({ todo, onUpdate, onDelete, onEdit }: TodoItemProps) {
    const [isUpdating, setIsUpdating] = useState(false);

    const handleToggleComplete = async () => {
        setIsUpdating(true);
        try {
            await onUpdate(todo.id, { isCompleted: !todo.isCompleted });
        } finally {
            setIsUpdating(false);
        }
    };

    const handleDelete = async () => {
        setIsUpdating(true);
        try {
            await onDelete(todo.id);
        } finally {
            setIsUpdating(false);
        }
    };

    const isOverdue = todo.dueDate && new Date(todo.dueDate) < new Date() && !todo.isCompleted;

    return (
        <Card className={cn(
            "transition-all duration-200 hover:shadow-md",
            todo.isCompleted && "opacity-75",
            isOverdue && "border-red-200 bg-red-50/50"
        )}>
            <CardContent className="p-4">
                <div className="flex items-start gap-3">
                    <div className="flex items-center pt-1">
                        <Checkbox
                            checked={todo.isCompleted}
                            onCheckedChange={handleToggleComplete}
                            disabled={isUpdating}
                            className="h-5 w-5"
                        />
                    </div>

                    <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                            <div className="flex-1">
                                <p className={cn(
                                    "text-sm font-medium break-words",
                                    todo.isCompleted && "line-through text-muted-foreground"
                                )}>
                                    {todo.content}
                                </p>

                                {todo.dueDate && (
                                    <div className="flex items-center gap-1 mt-2">
                                        <Calendar className="h-3 w-3 text-muted-foreground" />
                                        <span className={cn(
                                            "text-xs text-muted-foreground",
                                            isOverdue && "text-red-600 font-medium"
                                        )}>
                                            {format(new Date(todo.dueDate), "MMM d, yyyy")}
                                        </span>
                                        {isOverdue && (
                                            <Badge variant="destructive" className="text-xs px-1 py-0">
                                                Overdue
                                            </Badge>
                                        )}
                                    </div>
                                )}
                            </div>

                            <div className="flex items-center gap-1 flex-shrink-0">
                                <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => onEdit(todo)}
                                    disabled={isUpdating}
                                    className="h-8 w-8 p-0"
                                >
                                    <Pencil className="h-3 w-3" />
                                </Button>

                                <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={handleDelete}
                                    disabled={isUpdating}
                                    className="h-8 w-8 p-0 text-destructive hover:text-destructive"
                                >
                                    <Trash2 className="h-3 w-3" />
                                </Button>
                            </div>
                        </div>
                    </div>
                </div>
            </CardContent>
        </Card>
    );
}