import pandas as pd

def generate_sample_excel(filename="output.xlsx"):
    """Génère un fichier Excel de démonstration."""
    df = pd.DataFrame({"A": [1, 2, 3], "B": [4, 5, 6]})
    df.to_excel(filename, index=False)
    return filename