"use client";

import dynamic from "next/dynamic";

export const EditorLoader = dynamic(()=> import ("./plan-editor"), {ssr: false, loading: ()=> <p>Завантаження...</p>});