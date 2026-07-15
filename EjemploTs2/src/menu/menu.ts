import { rl } from "../utils/readline";
import { UsuarioService } from "../services/usuarioService";
import { Rol } from "../models/rol";
import { Estado } from "../models/estado";

const service = new UsuarioService();

function validarCorreo(correo: string): boolean {
    const regex = /^[a-zA-Z0-9._%+-]+@(gmail|outlook|yahoo)\.com$/i;
    return regex.test(correo);
}

async function login(): Promise<boolean> {
    console.log("=== INICIO DE SESIÓN ===");
    const usuarioCorrecto = "admin";
    const contrasenaCorrecta = "1234";

    const user = await rl.question("Usuario: ");
    const pass = await rl.question("Contraseña: ");

    if (user === usuarioCorrecto && pass === contrasenaCorrecta) {
        console.clear();
        console.log("¡Login correcto! Bienvenido al sistema.\n");
        return true;
    } else {
        console.log("Usuario o contraseña incorrectos. Intente de nuevo.\n");
        return await login();
    }
}

export async function menu() {
    const autenticado = await login();
    if (!autenticado) return;

    let opcion = 0;

    do {
        console.log("\n===== CRUD USUARIOS =====");
        console.log("1. Agregar");
        console.log("2. Listar");
        console.log("3. Buscar");
        console.log("4. Actualizar");
        console.log("5. Eliminar");
        console.log("6. Salir");

        opcion = Number(await rl.question("Opción: "));

        switch (opcion) {
            case 1:
                const id = Number(await rl.question("ID: "));
                const nombre = await rl.question("Nombre: ");
                
                let correo = "";
                while (true) {
                    correo = await rl.question("Correo (Gmail/Outlook/Yahoo): ");
                    if (validarCorreo(correo)) {
                        break;
                    } else {
                        console.log("Error: Solo se admiten correos de @gmail.com, @outlook.com o @yahoo.com.");
                    }
                }

                let edad = 0;
                while (true) {
                    edad = Number(await rl.question("Edad: "));
                    if (!isNaN(edad) && edad > 0) {
                        break;
                    } else {
                        console.log("Error: Ingrese una edad válida.");
                    }
                }

                const rolTexto = await rl.question("Rol (ADMIN/USUARIO): ");
                const estadoTexto = await rl.question("Estado (ACTIVO/INACTIVO): ");

                await service.agregar({
                    id,
                    nombre,
                    correo,
                    edad,
                    rol: rolTexto.toUpperCase() as Rol,
                    estado: estadoTexto.toUpperCase() as Estado
                });
                break;

            case 2:
                console.table(await service.listar());
                break;

            case 3:
                const buscar = Number(await rl.question("ID: "));
                console.log(await service.buscar(buscar));
                break;

            case 4:
                const idActualizar = Number(await rl.question("ID: "));
                const nombreNuevo = await rl.question("Nombre: ");
                
                let correoNuevo = "";
                while (true) {
                    correoNuevo = await rl.question("Correo (Gmail/Outlook/Yahoo): ");
                    if (validarCorreo(correoNuevo)) {
                        break;
                    } else {
                        console.log("Error: Solo se admiten correos de @gmail.com, @outlook.com o @yahoo.com.");
                    }
                }

                const rolNuevo = await rl.question("Rol: ");
                const estadoNuevo = await rl.question("Estado: ");

                const actualizado = await service.actualizar({
                    id: idActualizar,
                    nombre: nombreNuevo,
                    correo: correoNuevo,
                    edad: Number(await rl.question("Edad: ")),
                    rol: rolNuevo.toUpperCase() as Rol,
                    estado: estadoNuevo.toUpperCase() as Estado
                });

                console.log(actualizado ? "Actualizado" : "No existe");
                break;

            case 5:
                const eliminar = Number(await rl.question("ID: "));
                const eliminado = await service.eliminar(eliminar);
                console.log(eliminado ? "Eliminado" : "No encontrado");
                break;
        }

    } while (opcion != 6);

    rl.close();
}