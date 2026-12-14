import React from 'react'
import AuthForm from '../../components/AuthForm'
import DemoLoginButton from '../../components/DemoLoginButton'

const page = () => {
  return (
    <div className="flex w-full max-w-[520px] flex-col items-center gap-4">
      <AuthForm type="sign-in"/>
      <DemoLoginButton />
    </div>
  )
}

export default page
