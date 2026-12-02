#!/bin/bash

OUTPUT="/e/CODES/frontend/$(date +"%Y-%m-%d_%H-%M").txt"

mkdir -p "/e/CODES/frontend"
> "$OUTPUT"

echo "📁 Choisis une option :"
echo "1) Copier tous les fichiers"
echo "2) Entrer les noms des fichiers (ex: index.html,main.ts)"
echo "3) Entrer les noms des dossiers (ex: components,pages,shared)"
read -p "👉 Ton choix: " choice

echo ""

FILES=""

if [[ "$choice" == "1" ]]; then
    echo "📦 Copie de tous les fichiers..."
    FILES=$(find src -type f)

elif [[ "$choice" == "2" ]]; then
    echo "✍️ Exemple : index.html,main.ts"
    read -p "👉 Entre les noms des fichiers : " input

    IFS=',' read -ra FILE_ARRAY <<< "$input"

    for name in "${FILE_ARRAY[@]}"; do
        name=$(echo "$name" | xargs)

        found=$(find src -type f -name "$name")

        if [[ -n "$found" ]]; then
            FILES+="$found "
        else
            echo "⚠️ Fichier non trouvé : $name"
        fi
    done

elif [[ "$choice" == "3" ]]; then
    echo "📂 Exemple : components,pages,shared"
    read -p "👉 Entre les noms des dossiers : " input

    IFS=',' read -ra FOLDER_ARRAY <<< "$input"

    for folder in "${FOLDER_ARRAY[@]}"; do
        folder=$(echo "$folder" | xargs)

        found_folder=$(find src -type d -name "$folder")

        if [[ -n "$found_folder" ]]; then
            echo "📦 Ajout du dossier : $folder"

            folder_files=$(find "$found_folder" -type f)

            FILES+="$folder_files "
        else
            echo "⚠️ Dossier non trouvé : $folder"
        fi
    done

else
    echo "❌ Choix invalide"
    exit 1
fi

# Vérifier si aucun fichier trouvé
if [[ -z "$FILES" ]]; then
    echo "⚠️ Aucun fichier à copier"
    exit 1
fi

# Copier les fichiers
for file in $FILES; do
    echo "===== $file =====" >> "$OUTPUT"
    cat "$file" >> "$OUTPUT"
    echo -e "\n" >> "$OUTPUT"
done

echo "✅ Terminé ! Fichier généré : $OUTPUT"
