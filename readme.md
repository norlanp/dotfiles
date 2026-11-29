```
xcode-select --install
```

```
git clone https://github.com/zsh-users/zsh-autosuggestions ~/.zsh/zsh-autosuggestions
```

```
/bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/master/install.sh)"
```

```
git clone git@github.com:norlanp/dotfiles.git && cd dotfiles
```

```
# create Brewfile
# brew bundle dump --force

# install install contents of Brewfile
brew bundle
```

```
# unstow dotfiles
# stow --delete */

# stow all packages
stow */

# or stow explicitly:
# stow alacritty aliases git ideavim librewolf linearmouse nvim pi ripgrep scripts starship tmux zsh
```

## Pi config

`pi/.pi/agent/` is the single source of truth: `AGENTS.md`, `skills/`, `prompts/`.
`prompts/*.md` are symlinks to `../skills/<name>/SKILL.md`, so each skill is also a slash command.
`stow pi` links `~/.pi/agent/*` directly at these files.

```
# cleanup neovim install if necessary
rm -rf ~/.local/share/nvim
rm -rf ~/.local/state/nvim
rm -rf ~/.cache/nvim
```
