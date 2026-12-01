<?php

/**
 * Verifica que el interprete PHP pertenezca a una rama y nivel de parche que
 * incluyan las correcciones de seguridad publicadas el 19 de noviembre de 2026.
 * Ver docs/SECURITY_CVE_2026-12.md.
 */

$minimumByBranch = [
    '8.2' => '8.2.36',
    '8.3' => '8.3.37',
    '8.4' => '8.4.28',
    '8.5' => '8.5.13',
    '8.6' => '8.6.0',
];

$branch = PHP_MAJOR_VERSION . '.' . PHP_MINOR_VERSION;
$minimum = $minimumByBranch[$branch] ?? null;

if ($minimum === null || version_compare(PHP_VERSION, $minimum, '<')) {
    fwrite(
        STDERR,
        sprintf(
            "ERROR: PHP %s no esta soportado. Usa 8.2.36+, 8.3.37+, 8.4.28+, "
            . "8.5.13+ u 8.6.0+ dentro de la rama elegida.\n",
            PHP_VERSION
        )
    );
    fwrite(
        STDERR,
        "Motivo: los runtimes anteriores tienen vulnerabilidades criticas con "
        . "posibilidad de RCE. Ver docs/SECURITY_CVE_2026-12.md\n"
    );
    exit(1);
}

printf("OK: PHP %s cumple el piso seguro de la rama %s.\n", PHP_VERSION, $branch);
