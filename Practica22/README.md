# Práctica 22: CRUD con HttpClient, Interceptores, Guardias y Autenticación

## Ejercicio 1: guardar con POST

Si el formulario ya valida, ¿por qué también valida el servidor?
  Porque las validaciones del frontend viven en el navegador y cualquier usuario puede saltarlas enviando peticiones directas a la API (con Postman, `curl` o modificando el código). El servidor es la última frontera de seguridad para garantizar la integridad de los datos antes de guardarlos en la base de datos.

¿Por qué httpResource para leer y HttpClient para crear, editar y eliminar?
  `httpResource` está diseñado para consultas reactivas (`GET`) que se integran directo con Signals, manejando automáticamente el estado de carga, error y recarga cuando cambian sus parámetros. En cambio, `HttpClient` devuelve `Observables` ideales para operaciones imperativas disparadas por eventos del usuario (`POST`, `PATCH`, `DELETE`), permitiendo controlar exactamente cuándo se ejecutan y qué hacer al completarse.

¿Qué pasa si se olvida el subscribe()?
  En Angular, los `Observables` de `HttpClient` son fríos (*cold*), lo que significa que no ejecutan la petición HTTP hasta que alguien se suscribe a ellos. Si se olvida el `.subscribe()`, la petición nunca sale del navegador hacia el servidor.

## Ejercicio 2: el login, los interceptores y el guardia

¿A qué pieza de React corresponden las rutas hijas (children), el interceptor y el guardia?
  Las rutas hijas (`children`) corresponden a las rutas anidadas dentro de un componente layout con `<Outlet />` en React Router. El interceptor HTTP equivale a los interceptores de `axios` (o a un *wrapper* personalizado sobre `fetch`), mientras que el guardia de ruta (`canActivate`) corresponde a un componente envoltorio de ruta protegida (como `<ProtectedRoute>`) que redirige al login si no hay sesión.

¿Cuándo se ejecuta el guardia y por qué salir() tiene que navegar al login?
  El guardia se ejecuta justo antes de activar o entrar a la ruta protegida durante la navegación. El método `salir()` debe navegar explícitamente a `/login` porque limpiar el `localStorage` y las señales solo actualiza el estado en memoria; si el usuario ya está parado dentro de una vista del panel, el guardia no se vuelve a disparar hasta que haya un cambio de ruta, por lo que sin la redirección seguiría viendo la pantalla actual.

## Ejercicio 3: editar, eliminar y la guarda de salida

¿Cómo decide un mismo formulario, con dos rutas, si manda POST o PATCH?
  El formulario recibe el parámetro `:id` de la URL como un `input()`. Si `id()` tiene valor (ruta `/clases/:id/editar`), carga los datos existentes y al guardar ejecuta `PATCH` para actualizar; si `id()` es `undefined` (ruta `/clases/nueva`), parte vacío y ejecuta `POST` para crear.

¿Por qué el estado del formulario no se puede observar con un computed()?
  Porque `computed()` únicamente rastrea cambios en Signals de Angular, mientras que los formularios reactivos (`FormGroup` y `FormControl`) gestionan su estado interno (`dirty`, `valid`, `touched`) mediante propiedades mutables y flujos de RxJS (`valueChanges` / `statusChanges`), no con señales.

¿Qué diferencia hay entre canActivate y canDeactivate, y qué casos no cubre la guarda de salida?
  `canActivate` decide si un usuario tiene permiso para **entrar** a una ruta, mientras que `canDeactivate` decide si puede **salir** de la ruta actual (por ejemplo, cuando hay cambios sin guardar). La guarda `canDeactivate` solo intercepta navegaciones internas dentro del router de Angular, por lo que no cubre cerrar la pestaña, recargar el navegador con `F5` ni escribir una URL externa en la barra de direcciones (para eso se requiere el evento `beforeunload` del navegador).