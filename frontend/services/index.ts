// En este archivo se crearán todas las interfaces usadas en el backend

//Usuario
export interface User {
    id: number;
    username: string;
    email: string;
    first_name: string;
    last_name: string;
    weight: number | null;
    height: number | null;
    age: number | null;
    city: string;
    created_at: string;
    updated_at: string;
}