import { createContext, Dispatch, useContext, useState } from "react";

type CodigoInventarioContext = {
    codigo: number,
    setCodigo: Dispatch<React.SetStateAction<number>>
}

const CodigoInventarioContext = createContext<CodigoInventarioContext | null>(null);


export default function CodigoInventarioProvider({children}: {children: React.ReactNode}) {

    const [codigo, setCodigo] = useState<number>(0);

    return (
        <CodigoInventarioContext.Provider value={{codigo, setCodigo}}>
                {children}
        </CodigoInventarioContext.Provider>
    )
}

export const useCodigoInventario = () => {
    const context = useContext(CodigoInventarioContext);

    if(!context) {
        throw new Error("useAtivo deve ser usado dentro de um CodigoInventarioProvider");
    }

    return context;
}

