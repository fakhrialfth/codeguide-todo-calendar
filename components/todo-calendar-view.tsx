"use client";

import { useState } from "react";
import { Calendar } from "@/components/ui/calendar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { CheckCircle2, Circle, CalendarDays, X } from "lucide-react";
import { format, isSameDay, isToday, isPast, isFuture } from "date-fns";
import { cn } from "@/lib/utils";
import { Todo } from "@/db/schema";

interface TodoCalendarViewProps {
    todos: Todo[];
    onEditTodo: (todo: Todo) => void;
    onToggleComplete: (id: string, isCompleted: boolean) => void;
}

interface DayTodosProps {
    date: Date;
    todos: Todo[];
    onEditTodo: (todo: Todo) => void;
    onToggleComplete: (id: string, isCompleted: boolean) => void;
}

function DayTodos({ date, todos, onEditTodo, onToggleComplete }: DayTodosProps) {
    if (todos.length === 0) {
        return (
            <div className="text-center py-8 text-muted-foreground">
                <CalendarDays className="h-8 w-8 mx-auto mb-2 opacity-50" />
                <p>No tasks for {format(date, "MMMM d, yyyy")}</p>
            </div>
        );
    }

    const completedCount = todos.filter(todo => todo.isCompleted).length;

    return (
        <div className="space-y-3">
            <div className="flex items-center justify-between">
                <h3 className="font-medium">
                    {format(date, "EEEE, MMMM d, yyyy")}
                </h3>
                <Badge variant="secondary" className="text-xs">
                    {completedCount}/{todos.length} completed
                </Badge>
            </div>

            <div className="space-y-2">
                {todos.map((todo) => {
                    const isOverdue = todo.dueDate &&
                        isPast(new Date(todo.dueDate)) &&
                        !isToday(new Date(todo.dueDate)) &&
                        !todo.isCompleted;

                    return (
                        <Card
                            key={todo.id}
                            className={cn(
                                "cursor-pointer transition-all hover:shadow-md",
                                todo.isCompleted && "opacity-75",
                                isOverdue && "border-red-200 bg-red-50/50"
                            )}
                            onClick={() => onEditTodo(todo)}
                        >
                            <CardContent className="p-3">
                                <div className="flex items-start gap-3">
                                    <button
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            onToggleComplete(todo.id, !todo.isCompleted);
                                        }}
                                        className="mt-0.5"
                                    >
                                        {todo.isCompleted ? (
                                            <CheckCircle2 className="h-4 w-4 text-green-600" />
                                        ) : (
                                            <Circle className="h-4 w-4 text-muted-foreground" />
                                        )}
                                    </button>

                                    <div className="flex-1 min-w-0">
                                        <p className={cn(
                                            "text-sm break-words",
                                            todo.isCompleted && "line-through text-muted-foreground"
                                        )}>
                                            {todo.content}
                                        </p>

                                        {isOverdue && (
                                            <Badge variant="destructive" className="text-xs mt-1">
                                                Overdue
                                            </Badge>
                                        )}
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    );
                })}
            </div>
        </div>
    );
}

export function TodoCalendarView({ todos, onEditTodo, onToggleComplete }: TodoCalendarViewProps) {
    const [selectedDate, setSelectedDate] = useState<Date | undefined>(new Date());
    const [isDayDialogOpen, setIsDayDialogOpen] = useState(false);

    // Get todos for a specific date
    const getTodosForDate = (date: Date) => {
        return todos.filter(todo => {
            if (!todo.dueDate) return false;
            return isSameDay(new Date(todo.dueDate), date);
        });
    };

    // Get todos count for each date
    const getTodosCountForDate = (date: Date) => {
        const dayTodos = getTodosForDate(date);
        const completedCount = dayTodos.filter(todo => todo.isCompleted).length;
        const totalCount = dayTodos.length;

        if (totalCount === 0) return null;

        return { completed: completedCount, total: totalCount };
    };

    // Handle day click
    const handleDayClick = (date: Date) => {
        setSelectedDate(date);
        setIsDayDialogOpen(true);
    };

    // Custom day component for calendar
    const renderDay = (date: Date) => {
        const todosCount = getTodosCountForDate(date);
        const hasTodos = todosCount !== null;
        const isDateToday = isToday(date);
        const isDatePast = isPast(date) && !isDateToday;

        return (
            <div className="relative w-full h-full">
                <div
                    className={cn(
                        "w-full h-full flex items-center justify-center text-sm rounded-md transition-colors",
                        isDateToday && "bg-primary text-primary-foreground font-medium",
                        isDatePast && !isDateToday && "text-muted-foreground",
                        hasTodos && "cursor-pointer hover:bg-accent hover:text-accent-foreground",
                        "relative"
                    )}
                    onClick={() => hasTodos && handleDayClick(date)}
                >
                    <span>{format(date, "d")}</span>

                    {hasTodos && (
                        <div className="absolute bottom-1 left-1/2 transform -translate-x-1/2 flex gap-0.5">
                            {todosCount.completed < todosCount.total && (
                                <div className="w-1 h-1 bg-orange-500 rounded-full"></div>
                            )}
                            {todosCount.completed > 0 && (
                                <div className="w-1 h-1 bg-green-500 rounded-full"></div>
                            )}
                        </div>
                    )}
                </div>
            </div>
        );
    };

    // Get todos for selected date
    const selectedDateTodos = selectedDate ? getTodosForDate(selectedDate) : [];

    // Get upcoming todos (next 7 days)
    const getUpcomingTodos = () => {
        const today = new Date();
        const nextWeek = new Date(today);
        nextWeek.setDate(today.getDate() + 7);

        return todos.filter(todo => {
            if (!todo.dueDate || todo.isCompleted) return false;
            const dueDate = new Date(todo.dueDate);
            return dueDate >= today && dueDate <= nextWeek;
        }).sort((a, b) => new Date(a.dueDate!).getTime() - new Date(b.dueDate!).getTime());
    };

    const upcomingTodos = getUpcomingTodos();

    return (
        <div className="space-y-6">
            <div className="grid gap-6 lg:grid-cols-3">
                {/* Calendar */}
                <div className="lg:col-span-2">
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <CalendarDays className="h-5 w-5" />
                                Task Calendar
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <Calendar
                                mode="single"
                                selected={selectedDate}
                                onSelect={setSelectedDate}
                                components={{
                                    Day: ({ date, ...props }) => (
                                        <div {...props}>
                                            {renderDay(date)}
                                        </div>
                                    ),
                                }}
                                className="rounded-md border"
                            />

                            <div className="mt-4 flex items-center gap-4 text-xs text-muted-foreground">
                                <div className="flex items-center gap-1">
                                    <div className="w-2 h-2 bg-orange-500 rounded-full"></div>
                                    <span>Pending tasks</span>
                                </div>
                                <div className="flex items-center gap-1">
                                    <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                                    <span>Completed tasks</span>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* Upcoming Tasks Sidebar */}
                <div>
                    <Card>
                        <CardHeader>
                            <CardTitle className="text-lg">Upcoming Tasks</CardTitle>
                        </CardHeader>
                        <CardContent>
                            {upcomingTodos.length === 0 ? (
                                <div className="text-center py-6 text-muted-foreground">
                                    <CalendarDays className="h-6 w-6 mx-auto mb-2 opacity-50" />
                                    <p className="text-sm">No upcoming tasks in the next 7 days</p>
                                </div>
                            ) : (
                                <ScrollArea className="h-64">
                                    <div className="space-y-3">
                                        {upcomingTodos.map((todo) => (
                                            <Card
                                                key={todo.id}
                                                className="cursor-pointer transition-all hover:shadow-sm"
                                                onClick={() => onEditTodo(todo)}
                                            >
                                                <CardContent className="p-3">
                                                    <div className="flex items-start gap-2">
                                                        <Circle className="h-3 w-3 text-muted-foreground mt-0.5 flex-shrink-0" />
                                                        <div className="flex-1 min-w-0">
                                                            <p className="text-xs font-medium break-words">
                                                                {todo.content}
                                                            </p>
                                                            {todo.dueDate && (
                                                                <p className="text-xs text-muted-foreground mt-1">
                                                                    {format(new Date(todo.dueDate), "MMM d, yyyy")}
                                                                </p>
                                                            )}
                                                        </div>
                                                    </div>
                                                </CardContent>
                                            </Card>
                                        ))}
                                    </div>
                                </ScrollArea>
                            )}
                        </CardContent>
                    </Card>
                </div>
            </div>

            {/* Day Details Dialog */}
            <Dialog open={isDayDialogOpen} onOpenChange={setIsDayDialogOpen}>
                <DialogContent className="sm:max-w-[500px]">
                    <DialogHeader>
                        <div className="flex items-center justify-between">
                            <DialogTitle>
                                Tasks for {selectedDate && format(selectedDate, "MMMM d, yyyy")}
                            </DialogTitle>
                            <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => setIsDayDialogOpen(false)}
                            >
                                <X className="h-4 w-4" />
                            </Button>
                        </div>
                    </DialogHeader>

                    {selectedDate && (
                        <ScrollArea className="h-96">
                            <DayTodos
                                date={selectedDate}
                                todos={selectedDateTodos}
                                onEditTodo={onEditTodo}
                                onToggleComplete={onToggleComplete}
                            />
                        </ScrollArea>
                    )}
                </DialogContent>
            </Dialog>
        </div>
    );
}