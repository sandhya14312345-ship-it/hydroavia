module.exports = {
  env: {
    browser: true,
    es2021: true,
  },
  extends: ["eslint:recommended", "plugin:react/recommended"],
  settings: {
    react: {
      version: "detect",
    },
  },
  overrides: [
    {
      files: ["*.js", "*.jsx", ".css", ".json"],
      // "parser": "@babel/eslint-parser",
      parserOptions: {
        requireConfigFile: false,
        ecmaFeatures: {
          jsx: true,
          // "modules": true,
        },
        //   "babelOptions": {
        //     "presets": ["@babel/preset-react"]
        //  }
      },
      extends: ["eslint:recommended", "plugin:react/recommended"],
      // // "plugins": [
      // //   "jsx"
      // // ]
      rules: {
        // "react/jsx-no-text-children": "error",
        "react/jsx-no-literals": "error",
        "no-unused-vars": "off",
        "no-undef": "error",
        "no-async-promise-executor": "off",
        "react/react-in-jsx-scope": "off",
        "no-useless-escape": "off",
        "no-dupe-keys": ["error"],
        "no-extra-semi": ["warn"],
        "no-redeclare": ["warn"],
        "no-return-assign": ["error", "always"],
        "no-sequences": ["error"],
        "no-unreachable": ["error"],
        "no-unused-expressions": ["error"],
        "no-empty": ["off"],
        // console.log
        "no-console": ["warn"],

        // 'no-restricted-syntax': [
        //   'error',
        //   {
        //     selector: 'CatchClause > BlockStatement > ExpressionStatement:not(CallExpression[callee.property.name="logger"])',
        //     message: 'Missing logger.error(error) in catch block'
        //   }
        // ]

        // 'no-restricted-syntax': [
        //   'error',
        //   {
        //     selector: 'CatchClause > BlockStatement > ExpressionStatement:not(CallExpression[callee.object.name="logger"])',
        //     message: 'Missing logger.error(error) in catch block'
        //   }
        // ]
        'no-restricted-syntax': [
          'error',
          {
            // make optional chaining mandatory for if statement with object contains property
            selector: 'IfStatement >  MemberExpression[computed=false]:not(OptionalMemberExpression)',
            message: 'Missing optional chaining'
          }, {
            // make optional chaining mandatory for if statement with object contains property
            selector: 'LogicalExpression > MemberExpression[computed=false]:not(OptionalMemberExpression)',
            message: 'Missing optional chaining'
          },
          {
            selector: 'UnaryExpression[operator="!"] > MemberExpression[computed=false]:not(OptionalMemberExpression), BinaryExpression[operator="=="] > MemberExpression[computed=false]:not(OptionalMemberExpression)',
            message: 'Missing optional chaining'
          }
        ]



      }
    },
    {
      files: ["*.js"],
      rules: {
        'no-restricted-syntax': [
          'error',
          {
            // locations: ['*.js'],
            selector: 'CatchClause:not(:has(CallExpression[callee.object.name="logger"][callee.property.name="error"]))',
            message: 'Missing logger.error(error?.stack) in catch block'
          },
          {
            // promise must have catch after then in an ExpressionStatement
            selector: 'ExpressionStatement > CallExpression[callee.property.name="then"]:not(:has(CallExpression[callee.property.name="catch"]))',
            message: 'Missing catch block for promise'
          },
          {
            // functions with out try catch block
            selector: 'FunctionDeclaration:not(:has(TryStatement))',
            message: 'Missing try catch block'
          },
          {
            // make optional chaining mandatory for if statement with object contains property
            selector: 'IfStatement >  MemberExpression[computed=false]:not(OptionalMemberExpression)',
            message: 'Missing optional chaining'
          }, {
            // make optional chaining mandatory for if statement with object contains property
            selector: 'LogicalExpression > MemberExpression[computed=false]:not(OptionalMemberExpression)',
            message: 'Missing optional chaining'
          },
          {
            selector: 'UnaryExpression[operator="!"] > MemberExpression[computed=false]:not(OptionalMemberExpression), BinaryExpression[operator="=="] > MemberExpression[computed=false]:not(OptionalMemberExpression)',
            message: 'Missing optional chaining'
          }
          // {
          //   // mongo db projections with duplicate keys
          //   selector: 'Property[key.name="projection"] > ObjectExpression > Property[key.name="projection"]',
          //   message: 'Duplicate projection key'
          // },
        ]
      }
    }
  ],
  // "parser": "@babel/eslint-parser",
  parserOptions: {
    ecmaVersion: 2022,
    sourceType: "module",
  },
  plugins: ["prettier", "react"],
  globals: {
    // defalut node globals
    global: "readonly",
    process: "readonly",
    __dirname: "readonly",
  
    roelsCollection:"readonly",
    companiesCollection:"readonly"

  },
  // ,
};