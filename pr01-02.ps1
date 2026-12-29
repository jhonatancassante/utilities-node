# Rode na pasta do projeto. Para no primeiro erro e nunca toca em infra/migrations.
$ErrorActionPreference = 'Stop'
if (-not (Test-Path -LiteralPath 'package.json')) { throw 'Abra o PowerShell na pasta do utilities-node.' }
$apagar = @(
  'jsconfig.json'
)
foreach ($arquivo in $apagar) {
  if ($arquivo.Replace('\', '/') -like 'infra/migrations/*') { throw "Migration na lista: $arquivo" }
  if (Test-Path -LiteralPath $arquivo) { Remove-Item -LiteralPath $arquivo }
}
Write-Host 'Pronto: 0 renomeados, 1 apagados.'
