"use client";

import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { CalendarIcon, Loader2 } from "lucide-react";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import { Todo } from "@/db/schema";
import { toast } from "sonner";

const todoFormSchema = z.object({
    content: z.string().min(1, "Task content is required").max(500, "Task content must be less than 500 characters"),
    dueDate: z.date().optional(),
});

type TodoFormData = z.infer<typeof todoFormSchema>;

interface TodoFormProps {
    isOpen: boolean;
    onClose: () => void;
    onSubmit: (data: TodoFormData) => Promise<void>;
    editingTodo?: Todo | null;
}

export function TodoForm({ isOpen, onClose, onSubmit, editingTodo }: TodoFormProps) {
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [dueDateCalendarOpen, setDueDateCalendarOpen] = useState(false);

    const form = useForm<TodoFormData>({
        resolver: zodResolver(todoFormSchema),
        defaultValues: {
            content: "",
            dueDate: undefined,
        },
    });

    // Reset form when dialog opens/closes or editingTodo changes
    useEffect(() => {
        if (isOpen) {
            if (editingTodo) {
                form.reset({
                    content: editingTodo.content,
                    dueDate: editingTodo.dueDate ? new Date(editingTodo.dueDate) : undefined,
                });
            } else {
                form.reset({
                    content: "",
                    dueDate: undefined,
                });
            }
        }
    }, [isOpen, editingTodo, form]);

    const handleSubmit = async (data: TodoFormData) => {
        setIsSubmitting(true);
        try {
            await onSubmit(data);
            form.reset();
            onClose();
            toast.success(editingTodo ? "Task updated successfully!" : "Task created successfully!");
        } catch (error) {
            console.error("Error submitting todo:", error);
            toast.error(editingTodo ? "Failed to update task. Please try again." : "Failed to create task. Please try again.");
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === "Escape") {
            onClose();
        }
    };

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="sm:max-w-[425px]" onKeyDown={handleKeyDown}>
                <DialogHeader>
                    <DialogTitle>
                        {editingTodo ? "Edit Task" : "Create New Task"}
                    </DialogTitle>
                </DialogHeader>

                <Form {...form}>
                    <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6">
                        <FormField
                            control={form.control}
                            name="content"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Task Content</FormLabel>
                                    <FormControl>
                                        <Textarea
                                            placeholder="What needs to be done?"
                                            className="resize-none"
                                            rows={3}
                                            {...field}
                                            disabled={isSubmitting}
                                        />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        <FormField
                            control={form.control}
                            name="dueDate"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Due Date (Optional)</FormLabel>
                                    <Popover open={dueDateCalendarOpen} onOpenChange={setDueDateCalendarOpen}>
                                        <PopoverTrigger asChild>
                                            <FormControl>
                                                <Button
                                                    variant="outline"
                                                    className={cn(
                                                        "w-full pl-3 text-left font-normal",
                                                        !field.value && "text-muted-foreground"
                                                    )}
                                                    disabled={isSubmitting}
                                                >
                                                    {field.value ? (
                                                        format(field.value, "PPP")
                                                    ) : (
                                                        <span>Pick a date</span>
                                                    )}
                                                    <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                                                </Button>
                                            </FormControl>
                                        </PopoverTrigger>
                                        <PopoverContent className="w-auto p-0" align="start">
                                            <Calendar
                                                mode="single"
                                                selected={field.value}
                                                onSelect={(date) => {
                                                    field.onChange(date);
                                                    setDueDateCalendarOpen(false);
                                                }}
                                                disabled={(date) => date < new Date(new Date().setHours(0, 0, 0, 0))}
                                                initialFocus
                                            />
                                        </PopoverContent>
                                    </Popover>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        <div className="flex justify-end gap-3 pt-4">
                            <Button
                                type="button"
                                variant="outline"
                                onClick={onClose}
                                disabled={isSubmitting}
                            >
                                Cancel
                            </Button>
                            <Button type="submit" disabled={isSubmitting}>
                                {isSubmitting ? (
                                    <>
                                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                        {editingTodo ? "Updating..." : "Creating..."}
                                    </>
                                ) : (
                                    editingTodo ? "Update Task" : "Create Task"
                                )}
                            </Button>
                        </div>
                    </form>
                </Form>
            </DialogContent>
        </Dialog>
    );
}