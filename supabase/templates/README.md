# Correos de la cuenta (Supabase Auth)

Supabase manda estos correos, no la app. Se pegan a mano en el panel de Supabase:
**Authentication → Emails → Templates**.

| Plantilla en Supabase | Asunto | Archivo |
| --- | --- | --- |
| Confirm signup | Activa tu cuenta de Gen Hybrid | `confirmar-cuenta.html` |
| Reset password | Cambia tu contraseña de Gen Hybrid | `recuperar-contrasena.html` |

Los botones enlazan a `{{ .RedirectTo }}?token_hash={{ .TokenHash }}&type=…` (`email` en «Confirm signup», `recovery`
en «Reset password»), no a `{{ .ConfirmationURL }}`: así funciona aunque el correo se abra en otro navegador (en iPhone, la app instalada
y Safari no comparten sesión). La webapp lee `token_hash`: activa la cuenta (y recupera el test hecho sin cuenta, que viaja en los datos de la cuenta) o abre «Nueva contraseña».

Para que salgan como Gen Hybrid y lleguen rápido, Supabase tiene que enviarlos con Resend
(**Authentication → Emails → SMTP Settings**, «Enable custom SMTP»):

- Sender email: `hola@mail.genhybrid.app` · Sender name: `Gen Hybrid`
- Host: `smtp.resend.com` · Port: `465` · Username: `resend` · Password: una API key de Resend

Sin SMTP propio, Supabase envía desde su servidor de pruebas: remitente «Supabase Auth», en inglés,
lento y con un límite de unos pocos correos por hora para todo el proyecto (por eso algunos no llegan).

El enlace de confirmación vuelve a la webapp solo si su dirección está permitida en
**Authentication → URL Configuration**:

- Site URL: `https://genhybrid.app`
- Redirect URLs: `https://genhybrid.app/**` y `https://*-genhybridofficial-4179.vercel.app/**` (vistas previas)
