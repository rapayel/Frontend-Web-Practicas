# Práctica 21: Router, Formularios Reactivos y httpResource

## Ejercicio 1: el router y las páginas

¿Qué pieza de React Router corresponde a router-outlet, a routerLink y a routerLinkActive?
  `router-outlet` corresponde a `<Outlet />` (o `<Routes>`), donde se renderiza la vista de la ruta activa. `routerLink` corresponde a `<Link to="...">` para navegar sin recargar la página, y `routerLinkActive` corresponde a `<NavLink>`, que aplica clases automáticamente cuando el enlace coincide con la URL actual.

¿Por qué la ruta comodín (**) va al final y la ruta vacía necesita pathMatch: 'full'?
  Angular evalúa las rutas de arriba hacia abajo y toma la primera coincidencia; si `**` estuviera antes, atraparía cualquier URL e impediría llegar a las demás páginas. Por su parte, la ruta vacía `''` necesita `pathMatch: 'full'` porque toda URL empieza con una cadena vacía, y sin esa regla coincidiría siempre generando un ciclo infinito de redirección.

## Ejercicio 2: el formulario de nueva clase

¿Dónde vive el valor de un campo en un formulario reactivo y en qué se diferencia del useState de React?
  El valor vive dentro de una instancia de `FormControl` (agrupada en un `FormGroup`) en el modelo de TypeScript del componente, no en el DOM ni en el estado de renderizado. A diferencia de `useState` en React —donde cada cambio dispara un re-renderizado del componente—, `FormControl` gestiona su valor y estados (`touched`, `dirty`, `valid`) de forma independiente sin volver a renderizar todo el árbol.

¿Qué regresa un validador propio cuando el valor es válido y cuando no, y cómo se relaciona con hasError?
  Cuando el valor es válido regresa `null`, y cuando no lo es regresa un objeto literal con la clave del error (por ejemplo, `{ multiploDeCinco: true }`). El método `hasError('multiploDeCinco')` revisa la propiedad `errors` del control y devuelve `true` si esa llave existe en el objeto retornado por el validador.

## Ejercicio 3: el catálogo desde la API

¿Qué cambió en el servicio del catálogo y por qué ningún componente se enteró?
  Se reemplazaron los datos locales estáticos por un `httpResource` conectado a `GET /clases` que desenvuelve la respuesta de la API. Ningún componente se enteró porque el servicio mantuvo exactamente la misma interfaz pública de señales que ya consumían las vistas.

¿Por qué no hizo falta iniciar sesión para leer el catálogo?
  Porque en el backend el endpoint `GET /clases` está marcado como público con el decorador `@Publico()`, lo que le indica al guardia de autenticación (`JwtAuthGuard`) que permita la consulta sin exigir un token JWT.