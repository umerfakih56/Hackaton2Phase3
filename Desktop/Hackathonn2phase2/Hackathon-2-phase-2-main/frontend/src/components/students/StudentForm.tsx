"use client";

import { useActionState, startTransition, useEffect } from "react"; 
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useRouter } from "next/navigation";
import { useToast } from "@/hooks/use-toast";
import { Student } from "@/lib/definitions";
import { type State } from "@/lib/actions"; // Sahi import
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/Card";
import Link from "next/link";
import { ArrowLeft, Loader2 } from "lucide-react";

const StudentFormSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  email: z.string().email('Invalid email address'),
  age: z.coerce.number().int().positive('Age must be a positive number'),
});

type StudentFormData = z.infer<typeof StudentFormSchema>;

export function StudentForm({
  student,
  action,
}: {
  student?: Student;
  action: (state: State, formData: FormData) => Promise<State>;
}) {
  const router = useRouter();
  const { toast } = useToast();
  
  const [state, formAction, isPending] = useActionState(action, { message: null, errors: {} });

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<StudentFormData>({
    resolver: zodResolver(StudentFormSchema),
    defaultValues: {
      name: student?.name || "",
      email: student?.email || "",
      age: student?.age || undefined,
    },
  });

  const onSubmit = handleSubmit((data) => {
    const formData = new FormData();
    formData.append("name", data.name);
    formData.append("email", data.email);
    formData.append("age", data.age.toString());
    
    startTransition(() => {
      formAction(formData);
    });
  });

  useEffect(() => {
    if (state?.message) {
      if (!state.errors) {
        toast({ title: "Success", description: state.message });
        router.push("/students");
        router.refresh();
      } else {
        toast({ variant: "destructive", title: "Error", description: state.message });
      }
    }
  }, [state, router, toast]);

  return (
    <div className="max-w-2xl mx-auto p-4">
      <div className="mb-4">
        <Button variant="outline" size="sm" asChild>
          <Link href="/students">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Students
          </Link>
        </Button>
      </div>

      <form onSubmit={onSubmit}>
        <Card>
          <CardHeader>
            <CardTitle>{student ? "Edit Student" : "Add New Student"}</CardTitle>
            <CardDescription>Enter details below.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">Name</Label>
              <Input id="name" {...register("name")} />
              {(errors.name || state?.errors?.name) && (
                <p className="text-sm text-destructive">{errors.name?.message || state?.errors?.name?.[0]}</p>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input id="email" type="email" {...register("email")} />
              {(errors.email || state?.errors?.email) && (
                <p className="text-sm text-destructive">{errors.email?.message || state?.errors?.email?.[0]}</p>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="age">Age</Label>
              <Input id="age" type="number" {...register("age")} />
              {(errors.age || state?.errors?.age) && (
                <p className="text-sm text-destructive">{errors.age?.message || state?.errors?.age?.[0]}</p>
              )}
            </div>
          </CardContent>
          <CardFooter>
            <Button type="submit" className="w-full" disabled={isPending}>
              {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {student ? "Update Student" : "Create Student"}
            </Button>
          </CardFooter>
        </Card>
      </form>
    </div>
  );
}