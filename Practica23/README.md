# Práctica 23: Búsqueda Reactiva con RxJS y Signals

## Ejercicio 1: el tubo de búsqueda

¿Qué diferencia hay entre un signal y un Observable?
  Un `signal` siempre tiene un valor actual síncrono que se lee llamándolo como función (`valor()`), no requiere suscripción manual y notifica automáticamente a las vistas o `computed` que dependen de él. En cambio, un `Observable` representa un flujo de eventos asíncronos a lo largo del tiempo que no tiene valor inicial obligatorio, requiere `.subscribe()` para ejecutarse y permite encadenar operadores de tiempo y cancelación como `debounceTime` o `switchMap`.

## Ejercicio 2: la caja de búsqueda

¿qué problema evita switchMap y qué pasaría con mergeMap?
  `switchMap` evita las condiciones de carrera (*race conditions*) y el desperdicio de red al cancelar la petición HTTP anterior cada vez que llega un nuevo término de búsqueda, garantizando que el resultado mostrado siempre corresponda a la última escritura. Si se usara `mergeMap`, todas las peticiones se ejecutarían en paralelo sin cancelarse y, si una búsqueda vieja tardara más que la última, sobrescribiría la pantalla con resultados desactualizados.

¿qué pasa si se quita catchError y la API se apaga?
  Si se quita `catchError` del flujo interno de `switchMap`, el error HTTP propaga hacia el `BehaviorSubject` principal y termina (`error`) todo el tubo del `Observable`. Como resultado, la caja de búsqueda dejaría de reaccionar permanentemente incluso si el servidor vuelve a encenderse, además de provocar una excepción no controlada en consola.