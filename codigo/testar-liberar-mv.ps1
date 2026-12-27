<# Testes de liberar-mv.ps1. Não precisa de Windows. Uso: pwsh -File codigo/testar-liberar-mv.ps1 #>
. (Join-Path $PSScriptRoot 'liberar-mv.ps1')

$script:falhas = 0
function Test-Igual([string]$Nome, $Obtido, $Esperado) {
    $certo = "$Obtido" -eq "$Esperado"
    if (-not $certo) { $script:falhas++ }
    Write-Host ('{0} {1}{2}' -f ($certo ? 'ok    ' : 'FALHOU'), $Nome, ($certo ? '' : ": veio '$Obtido', era '$Esperado'"))
}
function Get-Preso($Processo, $Atual) { (Select-ProcessoPreso $Processo $Atual).Id -join ',' }

$processos = @(
    [pscustomobject]@{ Id = 10; SessionId = 0 }
    [pscustomobject]@{ Id = 21; SessionId = 1 }
    [pscustomobject]@{ Id = 31; SessionId = 2 }
    [pscustomobject]@{ Id = 32; SessionId = 2 }
    [pscustomobject]@{ Id = 41; SessionId = 3 }
)
Test-Igual 'encerra nas outras contas' (Get-Preso $processos 3) '21,31,32'
Test-Igual 'nunca fecha o programa de quem está na tela' (Get-Preso $processos 2) '21,41'
Test-Igual 'nunca toca na sessão dos serviços' (Get-Preso @($processos[0]) 1) ''
Test-Igual 'sem programa aberto, não faz nada' (Get-Preso @() 1) ''
exit $script:falhas
