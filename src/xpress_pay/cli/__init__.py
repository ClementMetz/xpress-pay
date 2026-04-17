import click
from xpress_pay.__about__ import __version__
from xpress_pay.excel_manager import generate_sample_excel

@click.group(context_settings={"help_option_names": ["-h", "--help"]}, invoke_without_command=True)
@click.version_option(version=__version__, prog_name="xpress_pay")
@click.pass_context
def xpress_pay(ctx):
    """Mon outil de gestion de paie Xpress."""
    if ctx.invoked_subcommand is None:
        # On appelle la logique métier ici
        file_created = generate_sample_excel("output.xlsx")
        click.echo(f"Succès ! Le fichier {file_created} a été généré.")