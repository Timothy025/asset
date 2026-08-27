import React, { useState } from 'react'
import { Form, Input, Button, Checkbox, message } from 'antd'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faEyeSlash, faEye, faEnvelope, faLock } from '@fortawesome/free-solid-svg-icons'
import { useNavigate } from 'react-router-dom'
import rOneLogo from '../../assets/r-one_logo.png'
import './Login.css'

function Login() {
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()
  const [form] = Form.useForm()

  function handleSubmit(values: { email: string; password: string; remember: boolean }) {
    const validCredentials = [
      { email: 'prototype@steam-a.com', password: 'Steam-@2025' },
      { email: 'demo@steam-a.com', password: 'Demo@2026' }
    ]

    const isValid = validCredentials.some(
      cred => cred.email === values.email && cred.password === values.password
    )

    if (!isValid) {
      message.error('Invalid username or password')
      return
    }

    setLoading(true)

    // Simulate API call
    setTimeout(() => {
      setLoading(false)
      message.success('Login successful!')

      // Store authentication token
      localStorage.setItem('isAuthenticated', 'true')

      // Store remember me preference
      if (values.remember) {
        localStorage.setItem('rememberMe', 'true')
        localStorage.setItem('userEmail', values.email)
      } else {
        localStorage.removeItem('rememberMe')
        localStorage.removeItem('userEmail')
      }

      // Navigate to dashboard
      navigate('/dashboard')
    }, 500)
  }

  // Load remembered email if exists
  React.useEffect(() => {
    const rememberedEmail = localStorage.getItem('userEmail')
    const rememberMe = localStorage.getItem('rememberMe') === 'true'
    
    if (rememberedEmail && rememberMe) {
      form.setFieldsValue({
        email: rememberedEmail,
        remember: true
      })
    }
  }, [form])

  return (
    <div className="login-container">
      <div className="login-card">
        <div className="login-header">
          <img src={rOneLogo} alt="r-one logo" className="login-logo" />
        </div>

        <Form
          form={form}
          name="login"
          onFinish={handleSubmit}
          layout="vertical"
          requiredMark={false}
          className="login-form"
        >
          <Form.Item
            name="email"
            rules={[
              { required: true, message: 'Please enter your email' },
              { type: 'email', message: 'Please enter a valid email' }
            ]}
          >
            <Input
              prefix={<FontAwesomeIcon icon={faEnvelope} />}
              placeholder="Email"
              size="large"
              className="login-input"
            />
          </Form.Item>

          <Form.Item
            name="password"
            rules={[
              { required: true, message: 'Please enter your password' },
              { min: 6, message: 'Password must be at least 6 characters' }
            ]}
          >
            <Input.Password
              prefix={<FontAwesomeIcon icon={faLock} />}
              placeholder="Password"
              size="large"
              iconRender={(visible) => (visible ? <FontAwesomeIcon icon={faEye} /> : <FontAwesomeIcon icon={faEyeSlash} />)}
              className="login-input"
            />
          </Form.Item>

          <div className="login-options">
            <Form.Item name="remember" valuePropName="checked" className="login-remember">
              <Checkbox>Remember me</Checkbox>
            </Form.Item>
            <a href="#" className="login-forgot-password" onClick={(e) => {
              e.preventDefault()
              message.info('Forgot password functionality coming soon')
            }}>
              Forgot password?
            </a>
          </div>

          <Form.Item>
            <Button
              type="primary"
              htmlType="submit"
              size="large"
              loading={loading}
              className="login-submit-button"
              block
            >
              Sign In
            </Button>
          </Form.Item>
        </Form>
      </div>
    </div>
  )
}

export default Login

