const git = require('isomorphic-git');
const fs = require('fs');
const path = require('path');

async function initializeRepo() {
  try {
    const dir = process.cwd();
    
    // Initialize git repository
    console.log('Initializing git repository...');
    await git.init({ fs, dir });
    console.log('✓ Git repository initialized');

    // Configure git user
    console.log('Configuring git user...');
    await git.setConfig({ fs, dir, path: 'user.name', value: 'Secure App Developer' });
    await git.setConfig({ fs, dir, path: 'user.email', value: 'dev@secureapp.com' });
    console.log('✓ Git user configured');

    // Stage all files
    console.log('Staging files...');
    const files = await getFilesRecursive(dir, ['.git', 'node_modules', '.env', 'data']);
    
    for (const file of files) {
      const relativePath = path.relative(dir, file);
      await git.add({ fs, dir, filepath: relativePath });
      console.log(`  + ${relativePath}`);
    }
    console.log(`✓ Staged ${files.length} files`);

    // Create initial commit
    console.log('Creating initial commit...');
    const commitHash = await git.commit({
      fs,
      dir,
      message: 'Initial commit: Secure Web Application with authentication, validation, and session handling'
    });
    console.log(`✓ Commit created: ${commitHash}`);

    console.log('\n========================================');
    console.log('✅ GitHub Repository Initialized!');
    console.log('========================================');
    console.log('\nNext steps:');
    console.log('1. Create a new repository on GitHub.com');
    console.log('2. Run: git remote add origin https://github.com/YOUR_USERNAME/secure-web-app.git');
    console.log('3. Run: git branch -M main');
    console.log('4. Run: git push -u origin main');
    console.log('\nRepository is ready for GitHub! 🚀');
  } catch (error) {
    console.error('Error initializing repository:', error);
    process.exit(1);
  }
}

async function getFilesRecursive(dir, ignore = []) {
  let files = [];
  
  function traverse(currentPath) {
    const items = fs.readdirSync(currentPath);
    
    for (const item of items) {
      const fullPath = path.join(currentPath, item);
      const stat = fs.statSync(fullPath);
      
      if (ignore.some(i => fullPath.includes(i))) {
        continue;
      }
      
      if (stat.isDirectory()) {
        traverse(fullPath);
      } else {
        files.push(fullPath);
      }
    }
  }
  
  traverse(dir);
  return files;
}

initializeRepo();
