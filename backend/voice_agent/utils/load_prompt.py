import os

def load_prompt(filename: str ) -> str:
    """
    Load the contents of the menu text file.
    Args:
        filename (str, optional): Path to the prompt text file.
    Returns:
        str: The full text content of the file.
    Raises:
        FileNotFoundError: If the file does not exist.
    """
    
    base_dir = os.path.dirname(os.path.abspath(__file__))
    menus_dir = os.path.join(base_dir, "..", "..","assets", "prompts")
    filepath = os.path.normpath(os.path.join(menus_dir, filename))
        
    with open(filepath, 'r', encoding='utf-8') as f:
        return f.read()
    
    
if __name__ == "__main__":
    filename = "voice_agent_prompt.txt"
    res = load_prompt(filename)
    print(res)