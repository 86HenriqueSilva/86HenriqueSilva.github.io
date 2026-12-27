<#
.SYNOPSIS
    Encerra só o programa que ficou aberto em outras contas de um computador compartilhado.

.DESCRIPTION
    Uma pessoa bloqueia a tela e sai com o sistema aberto. A próxima entra com a própria conta,
    e o sistema não abre para ela, porque ainda está preso na conta anterior.

    Este script fecha apenas esse programa, e apenas nas outras contas. Não faz logoff, não fecha
    outros programas e não apaga arquivos.

    Técnica: todo processo do Windows carrega o número da sessão em que nasceu (SessionId).
    Basta comparar com a sessão de quem está usando a tela. Não é preciso ler a saída de texto
    de comandos como "query user", que muda com o idioma do Windows.

    Atenção: o que a pessoa não salvou dentro do programa se perde. Rode antes com -WhatIf.

.PARAMETER Programa
    Nome do processo, sem ".exe". Aceita mais de um.

.PARAMETER PastaRegistro
    Onde guardar o histórico. O padrão é a pasta temporária do sistema.

.EXAMPLE
    .\liberar-mv.ps1 -WhatIf
    Mostra o que seria encerrado, sem mexer em nada.

.EXAMPLE
    .\liberar-mv.ps1 -Programa centbrowser, mvsoul

.NOTES
    Autor: Henrique Silva. Execute como administrador.
#>
[CmdletBinding(SupportsShouldProcess)]
param(
    [ValidateNotNullOrEmpty()]
    [string[]]$Programa = @('centbrowser'),

    [string]$PastaRegistro = [IO.Path]::GetTempPath()
)

function Select-ProcessoPreso {
    <# Regra de decisão, separada da execução para poder ser testada sem um Windows.
       A sessão 0 é a dos serviços do sistema, e nunca entra. #>
    param([object[]]$Processo, [int]$SessaoAtual)

    $Processo | Where-Object { $_ -and $_.SessionId -ne 0 -and $_.SessionId -ne $SessaoAtual }
}

function Write-Registro {
    param([string]$Situacao, [string]$Mensagem)

    $texto = '{0:yyyy-MM-dd HH:mm:ss} [{1}] {2}' -f (Get-Date), $Situacao, $Mensagem
    Write-Host $texto
    Add-Content -Path $arquivo -Value $texto -Encoding UTF8 -WhatIf:$false
}

# Carregado com ponto (. .\liberar-mv.ps1), o arquivo só entrega as funções. É assim que os testes o usam.
if ($MyInvocation.InvocationName -eq '.') { return }

$arquivo = Join-Path $PastaRegistro ('liberar-mv_{0:yyyy-MM-dd}.log' -f (Get-Date))
$sessaoAtual = (Get-Process -Id $PID).SessionId
$abertos = @(Get-Process -Name $Programa -ErrorAction SilentlyContinue)
$presos = @(Select-ProcessoPreso $abertos $sessaoAtual | Group-Object SessionId)
Write-Registro 'INFO' "Programa preso em $($presos.Count) outra(s) conta(s)."

foreach ($grupo in $presos) {
    $descricao = "$($Programa -join ', ') na sessão $($grupo.Name)"
    if (-not $PSCmdlet.ShouldProcess($descricao, 'Encerrar')) { continue }

    $grupo.Group | Stop-Process -Force -ErrorAction SilentlyContinue
    Start-Sleep -Milliseconds 800

    # Confere o resultado em vez de supor: só marca OK se o programa sumiu daquela sessão.
    $resto = @(Get-Process -Name $Programa -ErrorAction SilentlyContinue | Where-Object SessionId -EQ $grupo.Name)
    if ($resto.Count -eq 0) { Write-Registro 'OK' "Encerrado: $descricao. A conta continua aberta." }
    else { Write-Registro 'FALHOU' "Ainda aberto: $descricao. Confira se está como administrador." }
}
