# RegalaMatch 🎁

Aplicación web para 10 participantes. El sorteo ya se realizó por separado: esta app no sortea ni modifica asignaciones.

## Funciones
- Registro manual de hasta 10 nombres.
- Listas de deseos visibles para todos.
- Añadir varios regalos con fotos JPG/PNG/WebP (máximo 5 MB), enlaces de tiendas y preferencias.
- Editar y eliminar regalos. Diseño adaptable a móvil y computadora.

## Activar el guardado compartido
1. Crea un proyecto en https://supabase.com/.
2. En Supabase > SQL Editor, ejecuta todo el archivo `supabase/schema.sql`.
3. En Project Settings > API, copia Project URL y la clave pública `anon`.
4. En `app.js`, reemplaza `YOUR_SUPABASE_PROJECT_URL` y `YOUR_SUPABASE_ANON_KEY` por esos valores.
5. Sube los archivos a GitHub.

## Publicar con GitHub Pages
En el repositorio: Settings > Pages > Deploy from a branch > `main` > `/ (root)` > Save. Espera a que GitHub genere la dirección pública.

## Aviso de privacidad
Esta versión inicial permite a cualquier visitante que tenga el enlace ver, crear, editar y eliminar nombres y regalos. No confirma que la persona que escribe un nombre sea su titular. Úsala solo con un grupo de confianza y no guardes información sensible. Para evitar cambios ajenos habrá que añadir códigos personales/autenticación y políticas RLS por participante.

La clave `anon` es pública y apta para navegador. Nunca coloques una clave `service_role`, contraseñas ni secretos en `app.js`.
