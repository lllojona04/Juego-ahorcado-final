<?php
// Esta cabecera la ponemos para que peticiones AJAX se acepten desde fuera del dominio.
// Esta cabecera NO debe estar si haceis peticiones AJAX entre un mismo dominio
header("Access-Control-Allow-Origin: *");

function leerTexto($nombre){
	//Abrimos fichero y leemos
	$fichero=fopen("$nombre","r");
	$contenido=file_get_contents($nombre);
	fclose($fichero);
	return $contenido;
}

function sobrescribirTexto($nombre,$texto){
	// Nos cargamos el fichero y añadimos el texto
	$fichero=fopen("$nombre","w");
	fwrite($fichero,"$texto");
	fclose($fichero);
	// Obtenemos texto
	$contenido=leerTexto("$nombre");
	return $contenido;
}

function escribirTexto($nombre,$texto){
	// añadimos el texto
	$fichero=fopen("$nombre","a");
	fwrite($fichero,"$texto");
	fclose($fichero);
    // Obtenemos texto
	$contenido=leerTexto("$nombre");
	return $contenido;
}

// Obtener el archivo JSON
$datosJSON = file_get_contents("php://input");

// Decodificar los datos de JSON en un array de PHP
$datos = json_decode($datosJSON, true);

// Verificar si la decodificación fue correcta
if ($datos !== null) {
    // Acceder a los datos recibidos
    $nombre = isset($datos['nombre']) ? $datos['nombre'] : '';
    $texto = isset($datos['texto']) ? $datos['texto'] : '';
    $accion = isset($datos['accion']) ? $datos['accion'] : '';

    // Realizar operaciones con los datos recibidos
    if ($accion == "consultar") {
        // Verificar si el archivo existe
        if (file_exists($nombre)) {
            // Si existe leer el contenido del archivo
            $res=LeerTexto($nombre);
            echo($res);
        } else {
            // El archivo no existe
            echo("El archivo no existe.");
        }
    } elseif ($accion == "sobreescribir") {
            $res=sobrescribirTexto($nombre,$texto);
            echo($res);
    } elseif ($accion == "escribir") {
        $res=escribirTexto($nombre,$texto);
        echo($res);
        }else{
            echo("No se envio ninguna accion correcta");
        }
    }
?>