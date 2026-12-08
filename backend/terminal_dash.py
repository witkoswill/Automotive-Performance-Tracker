
import time
import requests

from rich.console import Console
from rich.live import Live
from rich.layout import Layout
from rich.panel import Panel
from rich.table import Table
from rich.text import Text

API_URL = "http://127.0.0.1:8000"

console = Console()


def create_metric_table(data):
    table = Table.grid(expand=True, padding=(0, 2))
    table.add_column("METRIC", style="white")
    table.add_column("VALUE", justify="right", style="bold cyan")

    table.add_row("Engine RPM", f"{data.get('rpm', 0)} RPM")
    table.add_row("Vehicle Speed", f"{data.get('speed', 0):.1f} MPH")
    table.add_row("Current Gear", str(data.get("gear", 0)))
    table.add_row("Turbo Boost", f"{data.get('boost_psi', 0):.1f} PSI")

    return table


def create_temperature_table(data):
    table = Table.grid(expand=True, padding=(0, 2))
    table.add_column("METRIC", style="white")
    table.add_column("VALUE", justify="right", style="bold yellow")

    table.add_row(
        "Coolant Temperature",
        f"{data.get('coolant_temp', 0):.1f} °C"
    )
    table.add_row(
        "Intake Temperature",
        f"{data.get('intake_temp', 0):.1f} °C"
    )

    return table


def create_controls_table(data):
    table = Table.grid(expand=True, padding=(0, 2))
    table.add_column("METRIC", style="white")
    table.add_column("VALUE", justify="right", style="bold green")

    table.add_row(
        "Throttle Position",
        f"{data.get('throttle_position', 0):.1f}%"
    )
    table.add_row(
        "Brake Position",
        f"{data.get('brake_position', 0):.1f}%"
    )

    return table


def create_dashboard(data, connected):
    layout = Layout()

    layout.split_column(
        Layout(name="header", size=5),
        Layout(name="main"),
        Layout(name="footer", size=3)
    )

    layout["main"].split_row(
        Layout(name="performance"),
        Layout(name="details")
    )

    layout["details"].split_column(
        Layout(name="temperatures"),
        Layout(name="controls")
    )

    status = (
        "[bold green]SIMULATOR ONLINE[/]"
        if connected
        else "[bold red]SIMULATOR OFFLINE[/]"
    )

    header = Text.from_markup(
    f"[bold red]Live Data[/]  |  "
    f"[white]2010 MAZDASPEED 3[/]  |  {status}"
    )

    layout["header"].update(
        Panel(header, border_style="red")
    )

    layout["performance"].update(
        Panel(
            create_metric_table(data),
            title="[bold red]PERFORMANCE[/]",
            border_style="red"
        )
    )

    layout["temperatures"].update(
        Panel(
            create_temperature_table(data),
            title="[bold yellow]ENGINE TEMPERATURES[/]",
            border_style="yellow"
        )
    )

    layout["controls"].update(
        Panel(
            create_controls_table(data),
            title="[bold green]DRIVER INPUTS[/]",
            border_style="green"
        )
    )

    layout["footer"].update(
        Panel(
            "[dim]LIVE TELEMETRY  |  Refresh: 0.25 seconds  |  Ctrl+C to exit[/]",
            border_style="bright_black"
        )
    )

    return layout


def main():
    console.clear()

    try:
        with Live(
            create_dashboard({}, False),
            console=console,
            refresh_per_second=10,
            screen=True
        ) as live:

            while True:
                try:
                    response = requests.get(
                        f"{API_URL}/telemetry/current",
                        timeout=2
                    )
                    response.raise_for_status()

                    data = response.json()
                    connected = True

                except requests.RequestException:
                    data = {}
                    connected = False

                live.update(create_dashboard(data, connected))

                time.sleep(0.25)

    except KeyboardInterrupt:
        console.print(
            "\n[bold yellow]BoostLab terminal dashboard stopped.[/]"
        )


if __name__ == "__main__":
    main()
