import React from "react";
import { Empty, Page } from "../ui/kit.jsx";
import { to } from "../ui/route.js";
export const NotFound = () => <Page title="Página no encontrada"><Empty title="Esta dirección no existe" action={<a className="btn" href={to("hoy")}>Ir a Hoy</a>}>El enlace puede haber cambiado en una actualización de la app.</Empty></Page>;
