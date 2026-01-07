#!/bin/bash
# Function to check and install dependencies
check_and_install() {
    DIR=$1
    echo "Checking dependencies in $DIR..."
    if [ ! -d "$DIR/node_modules" ]; then
        echo "Installing dependencies in $DIR..."
        (cd "$DIR" && npm install)
    else
        echo "Dependencies found in $DIR."
    fi
}
# Check root dependencies
check_and_install "."
# Check client dependencies
check_and_install "./client"
# Check server dependencies
check_and_install "./server"
echo "Starting Neuro Fitness App..."
npm run dev
