import os

def load_info(filename: str ) -> str:
    """
    Load the contents of the menu text file.
    Args:
        filename (str, optional): Path to the menu text file.
    Returns:
        str: The full text content of the file.
    Raises:
        FileNotFoundError: If the file does not exist.
    """
    
    base_dir = os.path.dirname(os.path.abspath(__file__))
    menus_dir = os.path.join(base_dir, "..", "..","assets", "info")
    filepath = os.path.normpath(os.path.join(menus_dir, filename))
        
    with open(filepath, 'r', encoding='utf-8') as f:
        return f.read()
    
    
if __name__ == "__main__":
    filename = "namma_info.txt"
    res = load_info(filename)
    print(res)