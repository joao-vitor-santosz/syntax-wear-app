import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { useAuth } from "../../contexts/AuthContext/AuthContext";
import { useState } from "react";
import { useNavigate } from "@tanstack/react-router";

export const LoginForm = () => {

    const [error, setError] = useState<string | null>(null);
    const [isSubmiting, setIsSubmiting] = useState(false);
    
    const { signIn } = useAuth();

    const navigate = useNavigate();

    const signInFormSchema = z.object({
        email: z.email("E-mail inválido"),
        password: z.string().min(6, "A senha deve ter no mínimo 6 caracteres"),
    });

    type SignInFormData = z.infer<typeof signInFormSchema>;

    const { register, handleSubmit, formState: { errors } } = useForm<SignInFormData>({
        resolver: zodResolver(signInFormSchema)
    });

    const onSubmit = async(data: SignInFormData) => {

        try {
            setIsSubmiting(true);
            await signIn(data);
            navigate({ to: "/" });
        } catch (error) {
            console.error("Erro ao fazer login:", error);

            if(error instanceof Error) {
                setError(error.message);
            } else {
                setError("Ocorreu um erro desconhecido ao fazer login.");
            }
        } finally {
            setIsSubmiting(false);
        }
    };


    return(
        <form className="flex flex-col gap-3.5" onSubmit={handleSubmit(onSubmit)}>
            <input type="email" placeholder="E-mail" className="border rounded-[1px] border-gray-200 w-full text-black p-3" {...register("email")}/>

            { errors.email && <span className="text-red-500 text-sm">{errors.email.message}</span> }

            <input type="password" placeholder="Senha" className="border rounded-[1px] border-gray-200 w-full text-black p-3" {...register("password")}/>

            { errors.password && <span className="text-red-500 text-sm">{errors.password.message}</span> }


            <button className="bg-[#212A2F] w-full p-3.5 rounded-[1px] cursor-pointer text-white disabled:opacity-60 disabled:cursor-not-allowed" type="submit" disabled={isSubmiting}>{isSubmiting ? "Enviando..." : "Continuar"}</button>
            
            { error && <span className="text-red-500 text-sm">{error}</span> }
        </form>
    )
}